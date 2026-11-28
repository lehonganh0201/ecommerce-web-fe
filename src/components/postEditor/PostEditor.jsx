import React, { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { TableKit } from "@tiptap/extension-table";
import Youtube from "@tiptap/extension-youtube";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import { Checkbox, Dropdown, Input, Modal, Popover, Select, Tooltip } from "antd";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Eraser,
  Highlighter,
  ImagePlus,
  Images,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Paperclip,
  Palette,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
  Youtube as YoutubeIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import ImageFigure from "./extensions/ImageFigure";
import FileAttachment from "./extensions/FileAttachment";
import MediaLibraryModal from "./MediaLibraryModal";
import { uploadPostMedia } from "@/apis/post";
import { compressImage, getErrorMessage, isImageFile } from "@/utils/post/postHelpers";
import "./postContent.css";

const TEXT_COLORS = ["#111827", "#6b7280", "#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#2563eb", "#7c3aed", "#db2777"];
const HIGHLIGHT_COLORS = ["#fef08a", "#fed7aa", "#fecaca", "#bbf7d0", "#bfdbfe", "#e9d5ff"];
const FILE_ACCEPT = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.csv";

const ToolbarButton = ({ title, onClick, active, disabled, children }) => (
  <Tooltip title={title} mouseEnterDelay={0.4}>
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center h-8 min-w-8 px-1.5 rounded-md text-gray-700 transition
        ${active ? "bg-orange-100 text-orange-700" : "hover:bg-gray-100"}
        ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
    >
      {children}
    </button>
  </Tooltip>
);

const Divider = () => <span className="w-px h-6 bg-gray-200 mx-1" />;

const ColorPalette = ({ colors, onPick, onReset, resetLabel }) => (
  <div className="w-44">
    <div className="grid grid-cols-5 gap-2">
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          className="w-6 h-6 rounded-full border border-gray-200"
          style={{ background: color }}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onPick(color)}
        />
      ))}
    </div>
    <button type="button" className="mt-2 text-xs text-gray-500 hover:text-gray-800" onClick={onReset}>
      {resetLabel}
    </button>
  </div>
);

/**
 * Trình soạn thảo bài viết dạng tài liệu (Tiptap).
 * - Ảnh: tải lên (nén WebP), dán (Ctrl+V), kéo thả từ máy tính, chọn từ thư viện; căn trái/phải/giữa,
 *   đổi kích thước, kéo thả di chuyển, chú thích, alt.
 * - Tệp: tải lên và chèn thẻ tải xuống, hoặc bôi đen chữ rồi gắn link tới tệp.
 * - Định dạng chữ, màu, căn lề, danh sách, trích dẫn, bảng, video YouTube, liên kết.
 *
 * @param initialContent JSON (ưu tiên) hoặc HTML ban đầu; chỉ dùng khi khởi tạo (đổi `key` để nạp lại)
 * @param onChange gọi với { json, html, text, words } mỗi khi nội dung đổi
 */
const PostEditor = ({ initialContent, onChange, onUploadingChange }) => {
  const { t } = useTranslation("post");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [linkModal, setLinkModal] = useState(null);
  const [youtubeModal, setYoutubeModal] = useState(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const uploadingRef = useRef(0);
  const uploadFilesRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        // Không gắn mặc định target/rel (tránh nofollow cho link nội bộ); backend tự thêm rel cho link mở tab mới
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: () => t("editor.placeholder") }),
      CharacterCount,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TableKit.configure({ table: { resizable: true } }),
      Youtube.configure({ nocookie: true, width: 640, height: 360 }),
      ImageFigure,
      FileAttachment,
    ],
    content: initialContent || "",
    editorProps: {
      attributes: { class: "post-content" },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files || []);
        if (!files.length) return false;
        event.preventDefault();
        uploadFilesRef.current?.(files);
        return true;
      },
      handleDrop: (view, event, slice, moved) => {
        if (moved) return false;
        const files = Array.from(event.dataTransfer?.files || []);
        if (!files.length) return false;
        event.preventDefault();
        const position = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        uploadFilesRef.current?.(files, position);
        return true;
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange?.({
        json: current.getJSON(),
        html: current.getHTML(),
        text: current.getText(),
        words: current.storage.characterCount.words(),
      });
    },
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return {};
      return {
        bold: current.isActive("bold"),
        italic: current.isActive("italic"),
        underline: current.isActive("underline"),
        strike: current.isActive("strike"),
        link: current.isActive("link"),
        bulletList: current.isActive("bulletList"),
        orderedList: current.isActive("orderedList"),
        blockquote: current.isActive("blockquote"),
        codeBlock: current.isActive("codeBlock"),
        highlight: current.isActive("highlight"),
        inTable: current.isActive("table"),
        heading: [2, 3, 4].find((level) => current.isActive("heading", { level })) || 0,
        align: ["left", "center", "right", "justify"].find((value) => current.isActive({ textAlign: value })) || "left",
        canUndo: current.can().undo(),
        canRedo: current.can().redo(),
        words: current.storage.characterCount.words(),
        characters: current.storage.characterCount.characters(),
        hasSelection: !current.state.selection.empty,
      };
    },
  });

  const setUploading = (delta) => {
    uploadingRef.current += delta;
    onUploadingChange?.(uploadingRef.current > 0);
  };

  /** Upload lần lượt từng tệp; ảnh được nén trước. Ảnh -> chèn ảnh, tệp khác -> chèn thẻ tải xuống hoặc gắn link. */
  const uploadFiles = async (files, position, { linkSelection = false } = {}) => {
    let insertAt = position;
    for (const file of files) {
      const image = isImageFile(file);
      const progressKey = image ? "editor.upload.imageProgress" : "editor.upload.fileProgress";
      const toastId = toast.loading(t(progressKey, { name: file.name, percent: 0 }));
      setUploading(1);
      try {
        const payload = image ? await compressImage(file) : file;
        const res = await uploadPostMedia(payload, {
          onProgress: (percent) =>
            toast.loading(t(progressKey, { name: file.name, percent }), { id: toastId }),
        });
        const media = res.data;
        const chain = () => editor.chain().focus();
        if (media.type === "IMAGE") {
          chain().insertImageFigure({ src: media.url, mediaId: media.id, alt: "" }, insertAt).run();
        } else if (linkSelection && !editor.state.selection.empty) {
          chain().extendMarkRange("link").setLink({ href: media.url, target: "_blank" }).run();
        } else {
          chain()
            .insertFileAttachment(
              { href: media.url, name: media.originalName, size: media.size, mediaId: media.id, mimeType: media.contentType },
              insertAt
            )
            .run();
        }
        insertAt = undefined; // các tệp sau chèn tiếp sau tệp vừa chèn
        toast.success(t("editor.upload.success", { name: media.originalName }), { id: toastId });
      } catch (error) {
        toast.error(getErrorMessage(error, t("editor.upload.error", { name: file.name })), { id: toastId });
      } finally {
        setUploading(-1);
      }
    }
  };
  uploadFilesRef.current = uploadFiles;

  if (!editor) return null;

  const run = (callback) => () => callback(editor.chain().focus()).run();

  const openLinkModal = () => {
    const previous = editor.getAttributes("link");
    setLinkModal({ href: previous.href || "", newTab: previous.target === "_blank" });
  };

  const applyLink = () => {
    const href = linkModal.href.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!href) {
      chain.unsetLink().run();
    } else if (editor.state.selection.empty && !editor.isActive("link")) {
      // Không bôi đen chữ: chèn chính đường dẫn làm nội dung link
      chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href, target: linkModal.newTab ? "_blank" : null } }] }).run();
    } else {
      chain.setLink({ href, target: linkModal.newTab ? "_blank" : null }).run();
    }
    setLinkModal(null);
  };

  const applyYoutube = () => {
    const src = youtubeModal.trim();
    if (src && !editor.commands.setYoutubeVideo({ src })) {
      toast.error(t("editor.youtube.invalid"));
      return;
    }
    setYoutubeModal(null);
  };

  const onPickFiles = (event, options) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length) uploadFiles(files, undefined, options);
  };

  return (
    <div className="post-editor border border-gray-200 rounded-xl bg-white">
      <div className="sticky top-0 z-30 flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-white/95 backdrop-blur px-2 py-1.5 rounded-t-xl">
        <ToolbarButton title={t("editor.toolbar.undo")} onClick={run((c) => c.undo())} disabled={!state.canUndo}>
          <Undo2 size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.redo")} onClick={run((c) => c.redo())} disabled={!state.canRedo}>
          <Redo2 size={16} />
        </ToolbarButton>
        <Divider />
        <Select
          size="small"
          value={state.heading}
          style={{ width: 120 }}
          onChange={(level) =>
            level ? editor.chain().focus().setHeading({ level }).run() : editor.chain().focus().setParagraph().run()
          }
          options={[
            { value: 0, label: t("editor.block.paragraph") },
            { value: 2, label: t("editor.block.heading2") },
            { value: 3, label: t("editor.block.heading3") },
            { value: 4, label: t("editor.block.heading4") },
          ]}
        />
        <Divider />
        <ToolbarButton title={t("editor.toolbar.bold")} onClick={run((c) => c.toggleBold())} active={state.bold}>
          <Bold size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.italic")} onClick={run((c) => c.toggleItalic())} active={state.italic}>
          <Italic size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.underline")} onClick={run((c) => c.toggleUnderline())} active={state.underline}>
          <UnderlineIcon size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.strike")} onClick={run((c) => c.toggleStrike())} active={state.strike}>
          <Strikethrough size={16} />
        </ToolbarButton>
        <Popover
          trigger="click"
          content={
            <ColorPalette
              colors={TEXT_COLORS}
              onPick={(color) => editor.chain().focus().setColor(color).run()}
              onReset={() => editor.chain().focus().unsetColor().run()}
              resetLabel={t("editor.toolbar.defaultColor")}
            />
          }
        >
          <span>
            <ToolbarButton title={t("editor.toolbar.textColor")}>
              <Palette size={16} />
            </ToolbarButton>
          </span>
        </Popover>
        <Popover
          trigger="click"
          content={
            <ColorPalette
              colors={HIGHLIGHT_COLORS}
              onPick={(color) => editor.chain().focus().setHighlight({ color }).run()}
              onReset={() => editor.chain().focus().unsetHighlight().run()}
              resetLabel={t("editor.toolbar.removeHighlight")}
            />
          }
        >
          <span>
            <ToolbarButton title={t("editor.toolbar.highlight")} active={state.highlight}>
              <Highlighter size={16} />
            </ToolbarButton>
          </span>
        </Popover>
        <ToolbarButton title={t("editor.toolbar.clearFormat")} onClick={run((c) => c.unsetAllMarks().clearNodes())}>
          <Eraser size={16} />
        </ToolbarButton>
        <Divider />
        {[
          { value: "left", icon: AlignLeft, title: t("editor.toolbar.alignLeft") },
          { value: "center", icon: AlignCenter, title: t("editor.toolbar.alignCenter") },
          { value: "right", icon: AlignRight, title: t("editor.toolbar.alignRight") },
          { value: "justify", icon: AlignJustify, title: t("editor.toolbar.alignJustify") },
        ].map(({ value, icon: Icon, title }) => (
          <ToolbarButton key={value} title={title} onClick={run((c) => c.setTextAlign(value))} active={state.align === value}>
            <Icon size={16} />
          </ToolbarButton>
        ))}
        <Divider />
        <ToolbarButton title={t("editor.toolbar.bulletList")} onClick={run((c) => c.toggleBulletList())} active={state.bulletList}>
          <List size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.orderedList")} onClick={run((c) => c.toggleOrderedList())} active={state.orderedList}>
          <ListOrdered size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.blockquote")} onClick={run((c) => c.toggleBlockquote())} active={state.blockquote}>
          <Quote size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.codeBlock")} onClick={run((c) => c.toggleCodeBlock())} active={state.codeBlock}>
          <Code2 size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.horizontalRule")} onClick={run((c) => c.setHorizontalRule())}>
          <Minus size={16} />
        </ToolbarButton>
        <Divider />
        <ToolbarButton title={t("editor.toolbar.link")} onClick={openLinkModal} active={state.link}>
          <Link2 size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.uploadImage")} onClick={() => imageInputRef.current?.click()}>
          <ImagePlus size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.imageLibrary")} onClick={() => setLibraryOpen(true)}>
          <Images size={16} />
        </ToolbarButton>
        <ToolbarButton
          title={state.hasSelection ? t("editor.toolbar.fileLinkSelection") : t("editor.toolbar.attachFile")}
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip size={16} />
        </ToolbarButton>
        <ToolbarButton title={t("editor.toolbar.youtube")} onClick={() => setYoutubeModal("")}>
          <YoutubeIcon size={16} />
        </ToolbarButton>
        <ToolbarButton
          title={t("editor.toolbar.table")}
          onClick={run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))}
          active={state.inTable}
        >
          <TableIcon size={16} />
        </ToolbarButton>
        {state.inTable && (
          <Dropdown
            trigger={["click"]}
            menu={{
              onClick: ({ key }) => editor.chain().focus()[key]().run(),
              items: [
                { key: "addRowAfter", label: t("editor.table.addRowAfter") },
                { key: "addColumnAfter", label: t("editor.table.addColumnAfter") },
                { key: "deleteRow", label: t("editor.table.deleteRow") },
                { key: "deleteColumn", label: t("editor.table.deleteColumn") },
                { key: "toggleHeaderRow", label: t("editor.table.toggleHeaderRow") },
                { key: "mergeOrSplit", label: t("editor.table.mergeOrSplit") },
                { type: "divider" },
                { key: "deleteTable", label: t("editor.table.deleteTable"), danger: true },
              ],
            }}
          >
            <button type="button" className="h-8 px-2 rounded-md text-xs text-orange-700 bg-orange-50 hover:bg-orange-100">
              {t("editor.table.menu")} ▾
            </button>
          </Dropdown>
        )}
        <input ref={imageInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => onPickFiles(e)} />
        <input
          ref={fileInputRef}
          type="file"
          accept={FILE_ACCEPT}
          hidden
          onChange={(e) => onPickFiles(e, { linkSelection: true })}
        />
      </div>

      <EditorContent editor={editor} />

      <div className="flex justify-end gap-4 border-t border-gray-100 px-4 py-2 text-xs text-gray-500">
        <span>{t("editor.stats.words", { count: state.words })}</span>
        <span>{t("editor.stats.characters", { count: state.characters })}</span>
        <span>~{t("editor.stats.readingTime", { count: Math.max(1, Math.ceil((state.words || 0) / 200)) })}</span>
      </div>

      <MediaLibraryModal
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onSelect={(media) => {
          editor.chain().focus().insertImageFigure({ src: media.url, mediaId: media.id, alt: "" }).run();
          setLibraryOpen(false);
        }}
      />

      <Modal
        open={Boolean(linkModal)}
        title={t("editor.link.title")}
        okText={t("editor.link.apply")}
        cancelText={t("common:action.cancel")}
        onOk={applyLink}
        onCancel={() => setLinkModal(null)}
        destroyOnHidden
      >
        {linkModal && (
          <div className="space-y-3">
            <Input
              autoFocus
              placeholder={t("editor.link.placeholder")}
              value={linkModal.href}
              onChange={(event) => setLinkModal({ ...linkModal, href: event.target.value })}
              onPressEnter={applyLink}
            />
            <Checkbox
              checked={linkModal.newTab}
              onChange={(event) => setLinkModal({ ...linkModal, newTab: event.target.checked })}
            >
              {t("editor.link.newTab")}
            </Checkbox>
          </div>
        )}
      </Modal>

      <Modal
        open={youtubeModal !== null}
        title={t("editor.youtube.title")}
        okText={t("editor.youtube.insert")}
        cancelText={t("common:action.cancel")}
        onOk={applyYoutube}
        onCancel={() => setYoutubeModal(null)}
        destroyOnHidden
      >
        <Input
          autoFocus
          placeholder="https://www.youtube.com/watch?v=..."
          value={youtubeModal || ""}
          onChange={(event) => setYoutubeModal(event.target.value)}
          onPressEnter={applyYoutube}
        />
      </Modal>
    </div>
  );
};

export default PostEditor;
