// Remark plugin that marks homework problems without a solution: a <Problem kind="homework"> followed
// (before the next <Problem> or the end of the file) by no <Solution> gets prop `reviewDate`
// = session date from frontmatter + 7 days, as an ISO date ("2026-12-10"). No date — nothing is changed.
import type { Node, Parent } from "unist";
import { toIsoDate } from "../format-date";

const PROBLEM_NAME = "Problem";
const SOLUTION_NAME = "Solution";
const REVIEW_ATTRIBUTE = "reviewDate";
const REVIEW_DELAY_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const JSX_TYPES = new Set(["mdxJsxFlowElement", "mdxJsxTextElement"]);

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

// Only the part of VFile we read: Astro puts parsed frontmatter into file.data.astro.frontmatter.
interface AstroFile {
  data: { astro?: { frontmatter?: Record<string, unknown> } };
}

function isJsxElement(node: Node, name: string): node is JsxElement {
  return JSX_TYPES.has(node.type) && "name" in node && node.name === name && "attributes" in node && Array.isArray(node.attributes);
}

function isParent(node: Node): node is Parent {
  return "children" in node && Array.isArray(node.children);
}

function isHomework(element: JsxElement): boolean {
  return element.attributes.some((attribute) => attribute.name === "kind" && attribute.value === "homework");
}

// YAML may give a Date (unquoted date) or a string (quoted); anything else or an invalid date is ignored.
function parseDate(value: unknown): Date | undefined {
  const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : undefined;
  return date && !Number.isNaN(date.getTime()) ? date : undefined;
}

export function remarkHomeworkReview() {
  return (tree: Node, file: AstroFile) => {
    const date = parseDate(file.data.astro?.frontmatter?.date);
    if (!date) return;
    const reviewDate = toIsoDate(new Date(date.getTime() + REVIEW_DELAY_DAYS * DAY_MS));

    // Homework problem waiting for a <Solution>; reset at the next <Problem>.
    let pending: JsxElement | undefined;

    const markPending = (): void => {
      if (!pending) return;
      pending.attributes = [
        ...pending.attributes.filter((attribute) => attribute.name !== REVIEW_ATTRIBUTE),
        { type: "mdxJsxAttribute", name: REVIEW_ATTRIBUTE, value: reviewDate },
      ];
      pending = undefined;
    };

    // Depth-first pre-order walk = document order.
    const walk = (node: Node): void => {
      if (isJsxElement(node, PROBLEM_NAME)) {
        markPending();
        if (isHomework(node)) pending = node;
      } else if (isJsxElement(node, SOLUTION_NAME)) {
        pending = undefined;
      }
      if (isParent(node)) node.children.forEach(walk);
    };

    walk(tree);
    markPending();
  };
}
