// Rehype plugin that serializes the statement of every MDX <Problem> to HTML and appends it
// to frontmatter as `problems: [{ kind, html, reviewDate? }]` (document order), so other pages can show it.
import type { Comment, Element, Root, RootContent, Text } from "hast";
import { toHtml } from "hast-util-to-html";
import type { Node, Parent } from "unist";
import type { VFile } from "vfile";

const PROBLEM_NAME = "Problem";
const JSX_TYPES = new Set(["mdxJsxFlowElement", "mdxJsxTextElement"]);
const EXPRESSION_TYPES = new Set(["mdxFlowExpression", "mdxTextExpression"]);
const PROBLEM_KINDS = ["main", "homework"] as const;
// Set on homework without a <Solution> by remark-homework-review.
const REVIEW_ATTRIBUTE = "reviewDate";

export type ProblemKind = (typeof PROBLEM_KINDS)[number];

export interface ProblemStatement {
  kind: ProblemKind;
  html: string;
  reviewDate?: string;
}

// Minimal structural types of mdast-util-mdx-jsx nodes (that package is only a transitive dependency).
interface JsxAttribute {
  type: string;
  name?: string;
  value?: unknown;
}

interface JsxElement extends Parent {
  name: string | null;
  attributes: JsxAttribute[];
}

// Statement content that hast-util-to-html can serialize as is.
type StatementNode = Element | Text | Comment;

function isJsxElement(node: Node): node is JsxElement {
  return JSX_TYPES.has(node.type) && "name" in node && "attributes" in node && Array.isArray(node.attributes);
}

function isParent(node: Node): node is Parent {
  return "children" in node && Array.isArray(node.children);
}

function isProblemKind(value: unknown): value is ProblemKind {
  return PROBLEM_KINDS.some((kind) => kind === value);
}

function isStatementNode(node: Node): node is StatementNode {
  if (node.type === "text" || node.type === "comment") return true;
  return node.type === "element" && "tagName" in node && node.tagName !== "img";
}

// Human-readable name of an unsupported node for the error message.
function describe(node: Node): string {
  if (isJsxElement(node)) return node.name ? `<${node.name}>` : "<>…</>";
  if (EXPRESSION_TYPES.has(node.type)) return "{…}";
  if (node.type === "element" && "tagName" in node && typeof node.tagName === "string") return `<${node.tagName}>`;
  return node.type;
}

function getFileName(file: VFile): string {
  // Path relative to the project root, with forward slashes on every OS.
  return (file.path || "<без имени>").replaceAll("\\", "/").replace(`${file.cwd.replaceAll("\\", "/")}/`, "");
}

// An MDX comment {/* … */} is an expression node whose estree program has an empty body.
function isEmptyExpression(node: Node): boolean {
  if (!EXPRESSION_TYPES.has(node.type) || !node.data || !("estree" in node.data)) return false;
  const estree: unknown = node.data.estree;
  if (typeof estree !== "object" || estree === null || !("body" in estree)) return false;
  return Array.isArray(estree.body) && estree.body.length === 0;
}

// Recursively checks that the statement contains only text, comments and non-img elements;
// MDX comments are dropped. Elements are copied, the source tree is left untouched.
function toStatementNodes(nodes: Node[], problem: JsxElement, file: VFile): StatementNode[] {
  return nodes
    .filter((node) => !isEmptyExpression(node))
    .map((node): StatementNode => {
      if (!isStatementNode(node)) {
        const line = node.position?.start.line ?? problem.position?.start.line ?? "?";
        throw new Error(
          `${getFileName(file)}, строка ${line}: внутри <Problem> блок ${describe(node)} не поддерживается — в условии допустимы только текст и формулы.`,
        );
      }
      if (node.type === "element") return { ...node, children: toStatementNodes(node.children, problem, file) };
      return node;
    });
}

function getReviewDate(problem: JsxElement): string | undefined {
  const value = problem.attributes.find((attribute) => attribute.name === REVIEW_ATTRIBUTE)?.value;
  return typeof value === "string" ? value : undefined;
}

function getKind(problem: JsxElement, file: VFile): ProblemKind {
  const value = problem.attributes.find((attribute) => attribute.name === "kind")?.value;
  if (isProblemKind(value)) return value;
  const line = problem.position?.start.line ?? "?";
  throw new Error(
    `${getFileName(file)}, строка ${line}: у <Problem> неверный kind ${JSON.stringify(value ?? null)}. Допустимо: ${PROBLEM_KINDS.join(", ")}.`,
  );
}

export function rehypeProblemStatements() {
  return (tree: Root, file: VFile) => {
    const problems: ProblemStatement[] = [];

    // Depth-first pre-order walk = document order. Nested <Problem> is rejected by the content check.
    const walk = (node: Node): void => {
      if (isJsxElement(node) && node.name === PROBLEM_NAME) {
        const kind = getKind(node, file);
        const children: RootContent[] = toStatementNodes(node.children, node, file);
        const html = toHtml({ type: "root", children }).trim();
        const reviewDate = getReviewDate(node);
        problems.push(reviewDate === undefined ? { kind, html } : { kind, html, reviewDate });
        return;
      }
      if (isParent(node)) node.children.forEach(walk);
    };

    walk(tree);

    // Astro keeps parsed frontmatter in file.data.astro.frontmatter; add our key without dropping others.
    const astro = (file.data.astro ??= {});
    const frontmatter = (astro.frontmatter ??= {});
    frontmatter.problems = problems;
  };
}
