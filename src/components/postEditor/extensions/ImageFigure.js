import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import ImageFigureView from "./ImageFigureView";

/**
 * Ảnh trong bài viết: căn trái/phải (chữ bao quanh) hoặc giữa, đổi kích thước theo % chiều rộng,
 * có chú thích và alt. Kéo thả để di chuyển tới vị trí bất kỳ trong bài.
 *
 * HTML xuất ra (backend sanitize giữ nguyên các thuộc tính này):
 * <figure data-type="image" data-align="left" style="width: 40%">
 *   <img src="..." alt="..." data-media-id="12"><figcaption>...</figcaption>
 * </figure>
 */
export const ImageFigure = Node.create({
  name: "imageFigure",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: "" },
      caption: { default: "" },
      mediaId: { default: null },
      align: { default: "center" },
      width: { default: "100%" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (element) => {
          const img = element.querySelector("img");
          if (!img) return false;
          return {
            src: img.getAttribute("src"),
            alt: img.getAttribute("alt") || "",
            mediaId: img.getAttribute("data-media-id"),
            caption: element.querySelector("figcaption")?.textContent || "",
            align: element.getAttribute("data-align") || "center",
            width: element.style.width || "100%",
          };
        },
      },
      {
        tag: "img[src]",
        getAttrs: (img) => ({
          src: img.getAttribute("src"),
          alt: img.getAttribute("alt") || "",
          mediaId: img.getAttribute("data-media-id"),
        }),
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const { src, alt, caption, mediaId, align, width } = node.attrs;
    const imgAttrs = { src, alt: alt || "" };
    if (mediaId) imgAttrs["data-media-id"] = String(mediaId);

    const figureAttrs = mergeAttributes(
      { "data-type": "image", "data-align": align || "center", style: `width: ${width || "100%"}` },
      // Không lặp lại các attribute của node lên figure
      Object.fromEntries(Object.entries(HTMLAttributes).filter(([key]) => key === "class"))
    );
    const children = [["img", imgAttrs]];
    if (caption) children.push(["figcaption", {}, caption]);
    return ["figure", figureAttrs, ...children];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageFigureView);
  },

  addCommands() {
    return {
      insertImageFigure:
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

export default ImageFigure;
