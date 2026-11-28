import React from "react";
import { NodeViewWrapper } from "@tiptap/react";
import { FileText, GripVertical, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatFileSize } from "@/utils/post/postHelpers";

const FileAttachmentView = ({ node, deleteNode, selected, editor }) => {
  const { t } = useTranslation("post");
  const { href, name, size } = node.attrs;
  const active = selected && editor.isEditable;

  return (
    <NodeViewWrapper data-type="file-attachment" style={{ clear: "both" }}>
      <div className="file-attachment-card" contentEditable={false}>
        {editor.isEditable && (
          <span
            data-drag-handle=""
            draggable="true"
            title={t("attachment.dragHandle")}
            style={{ cursor: "grab", display: "inline-flex", color: "#c2410c" }}
          >
            <GripVertical size={16} />
          </span>
        )}
        <FileText size={22} />
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="file-attachment-name"
          style={{ textDecoration: "none", color: "inherit" }}
          onClick={(event) => editor.isEditable && event.preventDefault()}
        >
          {name}
        </a>
        {size && <span className="file-attachment-size">{formatFileSize(size)}</span>}
        {active && (
          <button
            type="button"
            title={t("attachment.remove")}
            onClick={deleteNode}
            style={{ display: "inline-flex", color: "#b91c1c" }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </NodeViewWrapper>
  );
};

export default FileAttachmentView;
