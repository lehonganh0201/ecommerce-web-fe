import React, { useRef, useState } from "react";
import { NodeViewWrapper } from "@tiptap/react";
import { AlignCenter, AlignLeft, AlignRight, GripVertical, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

const WIDTH_PRESETS = ["25%", "50%", "75%", "100%"];
const ALIGNMENTS = [
  { value: "left", icon: AlignLeft, titleKey: "figure.alignLeft" },
  { value: "center", icon: AlignCenter, titleKey: "figure.alignCenter" },
  { value: "right", icon: AlignRight, titleKey: "figure.alignRight" },
];
const MIN_WIDTH_PERCENT = 10;

/**
 * Giao diện ảnh trong editor: thanh công cụ (kéo di chuyển, căn lề, kích thước, alt, xoá),
 * tay nắm ở góc để kéo đổi kích thước, ô nhập chú thích.
 */
const ImageFigureView = ({ node, updateAttributes, deleteNode, selected, editor }) => {
  const { t } = useTranslation("post");
  const { src, alt, caption, align, width } = node.attrs;
  const figureRef = useRef(null);
  const [showAlt, setShowAlt] = useState(false);
  const editable = editor.isEditable;
  const active = selected && editable;

  const startResize = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const figure = figureRef.current;
    const container = figure?.closest(".ProseMirror");
    if (!figure || !container) return;

    const style = getComputedStyle(container);
    const containerWidth =
      container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const startX = event.clientX;
    const startWidth = figure.getBoundingClientRect().width;
    // Ảnh căn phải neo ở mép phải nên kéo tay nắm sang trái mới làm ảnh to ra
    const direction = align === "right" ? -1 : 1;

    const toPercent = (clientX) => {
      const next = startWidth + (clientX - startX) * direction;
      return Math.min(100, Math.max(MIN_WIDTH_PERCENT, (next / containerWidth) * 100));
    };
    const onMove = (moveEvent) => {
      figure.style.width = `${toPercent(moveEvent.clientX)}%`;
    };
    const onUp = (upEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      updateAttributes({ width: `${Math.round(toPercent(upEvent.clientX))}%` });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <NodeViewWrapper
      as="figure"
      ref={figureRef}
      className={`post-figure ${active ? "is-selected" : ""}`}
      data-type="image"
      data-align={align}
      style={{ width }}
    >
      {active && (
        <div className="figure-toolbar" contentEditable={false}>
          <span
            className="figure-drag-handle"
            data-drag-handle=""
            draggable="true"
            title={t("figure.dragHandle")}
            style={{ display: "inline-flex", padding: "0 4px" }}
          >
            <GripVertical size={16} />
          </span>
          <span className="divider" />
          {ALIGNMENTS.map(({ value, icon: Icon, titleKey }) => (
            <button
              key={value}
              type="button"
              title={t(titleKey)}
              className={align === value ? "is-active" : ""}
              onClick={() => updateAttributes({ align: value })}
            >
              <Icon size={15} />
            </button>
          ))}
          <span className="divider" />
          {WIDTH_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              title={t("figure.width", { width: preset })}
              className={width === preset ? "is-active" : ""}
              onClick={() => updateAttributes({ width: preset })}
            >
              {preset}
            </button>
          ))}
          <span className="divider" />
          <button
            type="button"
            title={t("figure.altToggle")}
            className={showAlt ? "is-active" : ""}
            onClick={() => setShowAlt((value) => !value)}
          >
            ALT{!alt && <span style={{ color: "#fbbf24", marginLeft: 2 }}>!</span>}
          </button>
          <button type="button" title={t("figure.remove")} onClick={deleteNode}>
            <Trash2 size={15} />
          </button>
        </div>
      )}

      <img src={src} alt={alt} draggable={false} />

      {active && (
        <span
          className="figure-resize-handle"
          contentEditable={false}
          onPointerDown={startResize}
          title={t("figure.resize")}
          style={align === "right" ? { left: -7, right: "auto", cursor: "nesw-resize" } : undefined}
        />
      )}

      {active && showAlt && (
        <input
          className="figure-caption-input"
          style={{ fontStyle: "normal" }}
          value={alt}
          onChange={(event) => updateAttributes({ alt: event.target.value })}
          placeholder={t("figure.altPlaceholder")}
        />
      )}

      {active ? (
        <input
          className="figure-caption-input"
          value={caption}
          onChange={(event) => updateAttributes({ caption: event.target.value })}
          placeholder={t("figure.captionPlaceholder")}
        />
      ) : (
        caption && <figcaption>{caption}</figcaption>
      )}
    </NodeViewWrapper>
  );
};

export default ImageFigureView;
