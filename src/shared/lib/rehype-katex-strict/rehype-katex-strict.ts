// Rehype plugin that turns rehype-katex warnings into a build error.
// rehype-katex 7 only reports LaTeX errors via file.message; we want a broken formula to stop the build.
import type { Root } from "hast";
import type { Node } from "unist";
import type { VFile } from "vfile";

// Source text of the math node (rehype-katex reports the original <code> element).
function getText(node: Node): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if ("children" in node && Array.isArray(node.children)) return node.children.map(getText).join("");
  return "";
}

export function rehypeKatexStrict() {
  return (_tree: Root, file: VFile) => {
    const errors = file.messages.filter((message) => message.source === "rehype-katex");
    if (errors.length === 0) return;

    // Path relative to the project root, with forward slashes on every OS.
    const fileName = (file.path || "<без имени>").replaceAll("\\", "/").replace(`${file.cwd.replaceAll("\\", "/")}/`, "");
    const details = errors.map((message) => {
      const ancestors = message.ancestors ?? [];
      const element = ancestors.at(-1);
      // Display math <code> has no position of its own, only its <pre> parent does.
      const line = message.line ?? ancestors.findLast((node) => node.position)?.position?.start.line;
      const formula = element ? getText(element).trim() : "?";
      const reason = message.cause instanceof Error ? message.cause.message : message.reason;
      return `  ${fileName}:${line ?? "?"}\n  Формула: ${formula}\n  Ошибка KaTeX: ${reason}`;
    });

    throw new Error(`Ошибка в LaTeX-формуле (${errors.length} шт.):\n${details.join("\n\n")}`);
  };
}
