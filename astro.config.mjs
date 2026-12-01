// @ts-check
// Astro configuration: static output and self-hosted fonts (Fonts API).
import { defineConfig, fontProviders } from "astro/config";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  output: "static",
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
