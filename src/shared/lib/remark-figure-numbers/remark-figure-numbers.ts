// Remark plugin that numbers <Figure> MDX elements at build time (prop `n`, counted per file).
// A CSS counter is not used: it skips figures inside collapsed <details>, so numbers would jump.
import type { Node, Parent } from "unist";

const FIGURE_NAME = "Figure";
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

function isFigure(node: Node): node is JsxElement {
  return JSX_TYPES.has(node.type) && "name" in node && node.name === FIGURE_NAME && "attributes" in node && Array.isArray(node.attributes);
}

function isParent(node: Node): node is Parent {
  return "children" in node && Array.isArray(node.children);
}

// Attribute `n={value}`: MDX compiles expression attributes from data.estree, so a numeric literal is built here.
function createNumberAttribute(value: number): JsxAttribute {
  return {
    type: "mdxJsxAttribute",
    name: "n",
    value: {
      type: "mdxJsxAttributeValueExpression",
      value: String(value),
      data: {
        estree: {
          type: "Program",
          sourceType: "module",
          comments: [],
          body: [{ type: "ExpressionStatement", expression: { type: "Literal", value, raw: String(value) } }],
        },
      },
    },
  };
}

export function remarkFigureNumbers() {
  return (tree: Node) => {
    let count = 0;

    // Depth-first pre-order walk = document order.
    const walk = (node: Node): void => {
      if (isFigure(node)) {
        count += 1;
        node.attributes = [...node.attributes.filter((attribute) => attribute.name !== "n"), createNumberAttribute(count)];
      }
      if (isParent(node)) node.children.forEach(walk);
    };

    walk(tree);
  };
}
