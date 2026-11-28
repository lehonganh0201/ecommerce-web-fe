import { Node } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import FileAttachmentView from "./FileAttachmentView";
import { formatFileSize } from "@/utils/post/postHelpers";
import { t } from "@/i18n/format";

/**
 * Thẻ tệp đính kèm (pdf, docx, xlsx...) trong bài viết, người đọc bấm để tải xuống.
 *
 * HTML xuất ra:
 * <div data-type="file-attachment" data-media-id="3" data-file-name="bang-gia.pdf" data-file-size="12345">
 *   <a href="..." target="_blank" rel="noopener noreferrer" download="">
 *     <span class="file-attachment-name">bang-gia.pdf</span><span class="file-attachment-size">12 KB</span>
 *   </a>
 * </div>
 */
export const FileAttachment = Node.create({
  name: "fileAttachment",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      href: { default: null },
      name: { default: t("post:attachment.defaultName") },
      size: { default: null },
      mediaId: { default: null },
      mimeType: { default: null },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="file-attachment"]',
        getAttrs: (element) => {
          const link = element.querySelector("a");
          return {
            href: link?.getAttribute("href"),
            name:
              element.getAttribute("data-file-name") ||
              element.querySelector(".file-attachment-name")?.textContent ||
              link?.textContent,
            size: Number(element.getAttribute("data-file-size")) || null,
            mediaId: element.getAttribute("data-media-id"),
            mimeType: element.getAttribute("data-file-type"),
          };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const { href, name, size, mediaId, mimeType } = node.attrs;
    const wrapperAttrs = { "data-type": "file-attachment", "data-file-name": name };
    if (mediaId) wrapperAttrs["data-media-id"] = String(mediaId);
    if (size) wrapperAttrs["data-file-size"] = String(size);
    if (mimeType) wrapperAttrs["data-file-type"] = mimeType;

    const linkChildren = [["span", { class: "file-attachment-name" }, name || t("post:attachment.defaultName")]];
    if (size) linkChildren.push(["span", { class: "file-attachment-size" }, formatFileSize(size)]);

    return [
      "div",
      wrapperAttrs,
      ["a", { href, target: "_blank", rel: "noopener noreferrer", download: "" }, ...linkChildren],
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(FileAttachmentView);
  },

  addCommands() {
    return {
      insertFileAttachment:
        (attrs, position) =>
        ({ commands }) => {
          const content = { type: this.name, attrs };
          return typeof position === "number"
            ? commands.insertContentAt(position, content)
            : commands.insertContent(content);
        },
    };
  },
});

export default FileAttachment;
