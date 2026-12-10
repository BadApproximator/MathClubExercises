// @ts-check
// Astro configuration: static output, self-hosted fonts (Fonts API),
// MDX and build-time math rendering with KaTeX.
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import { defineConfig, fontProviders } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { rehypeKatexStrict } from "./src/shared/lib/rehype-katex-strict/index.ts";
import { rehypeProblemStatements } from "./src/shared/lib/rehype-problem-statements/index.ts";
import { remarkFigureNumbers } from "./src/shared/lib/remark-figure-numbers/index.ts";
import { remarkHomeworkReview } from "./src/shared/lib/remark-homework-review/index.ts";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  output: "static",
  integrations: [mdx()],
  // MDX inherits this processor. rehypeKatexStrict must run after rehypeKatex:
  // it fails the build on any LaTeX error that rehype-katex only reported.
  // strict: "error" also rejects non-ASCII text outside \text{...}.
  // remarkFigureNumbers passes "Fig. N" to every <Figure> as prop n (counted per file),
  // so numbering does not depend on collapsed <details>.
  // remarkHomeworkReview passes reviewDate (session date + 7 days) to homework <Problem> without a <Solution>.
  // rehypeProblemStatements runs after KaTeX so formulas are already HTML: it adds
  // frontmatter.problems = [{ kind, html }] with every <Problem> statement (used by the home page).
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkFigureNumbers, remarkHomeworkReview],
      rehypePlugins: [[rehypeKatex, { strict: "error" }], rehypeKatexStrict, rehypeProblemStatements],
    }),
  },
  // Fonts are downloaded at build time and served from our own domain.
  // latin-ext is needed for Serbian Latin (ć, č, đ, š, ž).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Literata",
      cssVariable: "--font-literata",
      weights: [400, 600, 700],
      styles: ["normal", "italic"],
      subsets: ["cyrillic", "latin", "latin-ext"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Inter",
      cssVariable: "--font-inter",
      weights: [400, 500, 600],
      styles: ["normal"],
      subsets: ["cyrillic", "latin", "latin-ext"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
});
