import path from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";
import react from "@vitejs/plugin-react";

const webSrcDir = path.resolve(process.cwd(), "src");
const nextMocksPath = path.resolve(process.cwd(), ".storybook/next-mocks.tsx");

/**
 * FinAI Web — Storybook Vite Configuration
 *
 * Uses @storybook/react-vite for fast isolated previews of FinAI Web domain
 * features (AI Advisor, Dashboard, Accounts, Goals, Budgets, Transactions).
 */
const config: StorybookConfig = {
  stories: [
    "../src/**/*.mdx",
    "../../../packages/ui/src/**/*.mdx",
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
    "../src/**/*.stories.@(ts|tsx)",
  ],

  addons: ["@storybook/addon-essentials", "@storybook/addon-a11y"],

  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(viteConfig) {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), react()];
    viteConfig.define = {
      ...viteConfig.define,
      "process.env": JSON.stringify({}),
    };
    viteConfig.resolve = viteConfig.resolve ?? {};
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string> | undefined),
      "@": webSrcDir,
      "next/link": nextMocksPath,
      "next/image": nextMocksPath,
      "next/navigation": nextMocksPath,
    };
    return viteConfig;
  },

  typescript: {
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
};

export default config;
