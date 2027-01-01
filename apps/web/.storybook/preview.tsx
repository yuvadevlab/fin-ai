/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useState } from "react";
import type { Preview } from "@storybook/react";
import { INITIAL_VIEWPORTS } from "@storybook/addon-viewport";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider, Toaster } from "@fin-ai/ui";
import { WorkspaceRole } from "@fin-ai/shared-types";
import {
  WorkspaceContext,
  type WorkspaceContextValue,
} from "../src/providers/workspace/workspace-context";
import "@fin-ai/ui/styles.css";
import "../src/app/globals.css";

const STORYBOOK_WORKSPACE: WorkspaceContextValue = {
  activeWorkspaceId: "ws-storybook",
  activeWorkspace: null,
  workspaces: [],
  isLoading: false,
  userRole: WorkspaceRole.OWNER,
  isReadOnly: false,
  switchWorkspace: () => {},
};

function StorybookWrapper({ children, theme }: { children: React.ReactNode; theme: string }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: Infinity,
          },
        },
      }),
  );

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.setAttribute("data-brand", "fin-ai");
    document.documentElement.setAttribute("data-theme", isDark ? "fin-ai-dark" : "fin-ai-light");
    return () => {
      document.documentElement.classList.remove("dark");
      document.documentElement.removeAttribute("data-brand");
      document.documentElement.removeAttribute("data-theme");
    };
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <WorkspaceContext.Provider value={STORYBOOK_WORKSPACE}>
        <TooltipProvider>
          <div className="fn-app-body">{children}</div>
          <Toaster />
        </TooltipProvider>
      </WorkspaceContext.Provider>
    </QueryClientProvider>
  );
}

const preview: Preview = {
  decorators: [
    (Story, context) => (
      <StorybookWrapper theme={context.globals.theme ?? "light"}>
        <Story />
      </StorybookWrapper>
    ),
  ],

  globalTypes: {
    theme: {
      description: "Global theme for components",
      toolbar: {
        title: "Theme",
        icon: "circle",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
      defaultValue: "light",
    },
  },

  parameters: {
    nextjs: {
      appDirectory: true,
    },

    layout: "padded",

    viewport: {
      viewports: {
        mobile375: {
          name: "Mobile — iPhone SE/14 (375px)",
          styles: { width: "375px", height: "812px" },
          type: "mobile",
        },
        mobile430: {
          name: "Mobile — Large (430px)",
          styles: { width: "430px", height: "932px" },
          type: "mobile",
        },
        tablet768: {
          name: "Tablet — iPad (768px)",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        desktop1280: {
          name: "Desktop (1280px)",
          styles: { width: "1280px", height: "800px" },
          type: "desktop",
        },
        desktop1440: {
          name: "Desktop Wide (1440px)",
          styles: { width: "1440px", height: "900px" },
          type: "desktop",
        },
        ...INITIAL_VIEWPORTS,
        viewportSm: {
          name: "Breakpoint sm (640px)",
          styles: { width: "640px", height: "900px" },
          type: "mobile",
        },
        viewportMd: {
          name: "Breakpoint md (768px)",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        viewportLg: {
          name: "Breakpoint lg (1024px)",
          styles: { width: "1024px", height: "768px" },
          type: "desktop",
        },
        viewportXl: {
          name: "Breakpoint xl (1280px)",
          styles: { width: "1280px", height: "800px" },
          type: "desktop",
        },
        viewport2Xl: {
          name: "Breakpoint 2xl (1536px)",
          styles: { width: "1536px", height: "960px" },
          type: "desktop",
        },
        ultrawide: {
          name: "UltraWide 4K (1920px)",
          styles: { width: "1920px", height: "1080px" },
          type: "desktop",
        },
      },
      defaultViewport: "responsive",
    },

    a11y: {
      config: {
        rules: [
          { id: "color-contrast", enabled: true },
          { id: "button-name", enabled: true },
          { id: "label", enabled: true },
        ],
      },
      manual: false,
    },
  },
};

export default preview;
