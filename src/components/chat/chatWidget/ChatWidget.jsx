import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { useTranslation } from "react-i18next";
import { fetchChatHistory } from "@/apis/chat";
import i18n, { getCurrentLanguage } from "@/i18n";
import { formatCurrency } from "@/i18n/format";

const MAX_LENGTH = 1000;
const DEFAULT_IMAGE = "/images/default.jpg";

// Backend trả type USER | CHATBOT | SYSTEM
const toUiType = (type) =>
  type === "USER" ? "user" : type === "SYSTEM" ? "system" : "bot";

const formatPrice = (price) =>
  price != null
    ? formatCurrency(price)
    : "N/A";

const ProductCard = ({ product, onOpen }) => {
  const { t } = useTranslation("chat");
  const image = product.images?.[0]?.image || DEFAULT_IMAGE;
  const description = product.description
    ? product.description.length > 60
      ? product.description.substring(0, 60) + "..."
      : product.description
    : "";

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow duration-200">
      <img
        src={image}
        alt={product.name}
        className="w-full h-24 object-cover rounded-lg mb-2"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = DEFAULT_IMAGE;
        }}
      />
      <h4 className="font-semibold text-sm text-gray-800 mb-1">{product.name}</h4>
      <p className="text-sm font-bold text-blue-600 mb-1">{formatPrice(product.basePrice)}</p>
      <p className="text-xs text-gray-500 mb-2">{t("product.stock", { count: product.stock || 0 })}</p>
      {description && <p className="text-xs text-gray-700 mb-3">{description}</p>}
      <button
        type="button"
        onClick={() => onOpen(product.id)}
        className="w-full bg-blue-500 text-white px-3 py-2 rounded-lg text-xs font-medium hover:bg-blue-600 transition-colors duration-200 cursor-pointer"
      >
        {t("common:action.viewDetail")}
      </button>
    </div>
  );
};

// Nội dung luôn render dạng text (React tự escape) -> không còn lỗ hổng XSS như khi dùng dangerouslySetInnerHTML
const MessageBubble = ({ message, onOpenProduct }) => {
  const { type, content, products } = message;
  const bubbleClass =
    type === "user"
      ? "ml-auto bg-blue-500 text-white rounded-2xl p-3 shadow-lg"
      : type === "bot"
      ? "mr-auto bg-gray-100 text-gray-800 rounded-2xl p-3 shadow-sm"
      : "mx-auto bg-yellow-100 text-yellow-800 rounded-xl p-2 shadow-sm";

  return (
    <div className={`mb-3 max-w-xs ${bubbleClass}`}>
      {content && <p className="whitespace-pre-line text-sm">{content}</p>}
      {products?.length > 0 && (
        <div className="grid gap-2 mt-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
          ))}
        </div>
      )}
    </div>
  );
};

const TypingIndicator = () => (
  <div className="mb-3 max-w-xs mr-auto bg-gray-100 rounded-2xl p-3 shadow-sm">
    <div className="flex items-center space-x-1">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0s]"></span>
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.1s]"></span>
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
    </div>
  </div>
);

const ChatWidget = () => {
  const { t } = useTranslation("chat");
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const stompClientRef = useRef(null);
  const TOKEN = localStorage.getItem("accessToken");
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  // Tải lịch sử chat lần đầu mở widget (lịch sử chỉ lưu phần chữ)
  useEffect(() => {
    if (!isOpen || historyLoaded || !TOKEN) return;
    setHistoryLoaded(true);
    fetchChatHistory(0, 20)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data ?? [];
        const history = [...list].reverse().map((m) => ({
          type: toUiType(m.type),
          content: m.content,
        }));
        setMessages((prev) => [...history, ...prev]);
      })
      .catch(() => {});
  }, [isOpen, historyLoaded, TOKEN]);

  useEffect(() => {
    if (!TOKEN) {
      return;
    }

    const client = new Client({
      webSocketFactory: () =>
        new SockJS(import.meta.env.VITE_API_URL.replace("/api/v1", "") + "/ws"),
      connectHeaders: {
        Authorization: `Bearer ${TOKEN}`,
        "accept-language": getCurrentLanguage(),
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });

    // Gửi ngôn ngữ hiện tại mỗi lần (re)connect để bot trả lời đúng ngôn ngữ
    client.beforeConnect = () => {
      client.connectHeaders = {
        ...client.connectHeaders,
        "accept-language": getCurrentLanguage(),
      };
    };

    client.onConnect = () => {
      stompClientRef.current = client;

      // Kênh riêng của từng người dùng: chỉ nhận câu trả lời của chính mình
      client.subscribe("/user/queue/message", (msg) => {
        try {
          const response = JSON.parse(msg.body);
          setMessages((prev) => [
            ...prev,
            {
              type: toUiType(response.type),
              content: response.content || i18n.t("chat:message.noContent"),
              products: response.products || [],
            },
          ]);
        } catch (error) {
          console.error("Error parsing message:", error);
        } finally {
          setIsTyping(false);
        }
      });
    };

    client.onStompError = (frame) => {
      console.error("STOMP error:", frame);
      setMessages((prev) => [
        ...prev,
        { content: i18n.t("chat:message.connectionError"), type: "system" },
      ]);
      setIsTyping(false);
    };

    client.activate();

    return () => client.deactivate();
  }, [TOKEN]);

  const openProduct = (productId) => navigate(`/product/${productId}`);

  const sendMessage = () => {
    const content = inputRef.current.value.trim();
    if (!content || isTyping) return;

    if (content.length > MAX_LENGTH) {
      setMessages((prev) => [
        ...prev,
        { content: t("message.maxLength", { max: MAX_LENGTH }), type: "system" },
      ]);
      return;
    }

    const client = stompClientRef.current;
    if (client && client.connected) {
      client.publish({
        destination: "/app/message",
        headers: { "accept-language": getCurrentLanguage() },
        body: JSON.stringify({ content }),
      });

      setMessages((prev) => [...prev, { content, type: "user" }]);
      inputRef.current.value = "";
      setIsTyping(true);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          content: TOKEN
            ? t("message.reconnecting")
            : t("message.loginRequired"),
          type: "system",
        },
      ]);
    }
  };

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-full shadow-xl cursor-pointer z-50 hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 active:scale-95"
      >
        <IoChatbubbleEllipsesOutline size={24} />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white shadow-2xl rounded-3xl z-50 border border-gray-200/50 flex flex-col overflow-hidden">
          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h3 className="font-bold text-lg text-gray-800 flex items-center">
              <IoChatbubbleEllipsesOutline className="mr-2 text-blue-500" size={20} />
              {t("widget.title")}
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              aria-label={t("common:action.close")}
              className="p-2 rounded-full hover:bg-gray-200 transition-colors duration-200 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
            {messages.length === 0 && !isTyping && (
              <p className="text-center text-sm text-gray-500 mt-4">
                {t("widget.welcome")}
              </p>
            )}
            {messages.map((msg, idx) => (
              <MessageBubble key={idx} message={msg} onOpenProduct={openProduct} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} className="pb-2"></div>
          </div>

          <div className="border-t border-gray-200 p-3 bg-white">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={t("widget.inputPlaceholder")}
                maxLength={MAX_LENGTH}
                className="flex-1 border border-gray-300 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 transition-all"
                ref={inputRef}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <button
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-2xl text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={sendMessage}
                disabled={isTyping}
              >
                {t("widget.send")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
