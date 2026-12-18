"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell, Sidebar, TopBar, Sheet, SheetContent, SheetTitle } from "@fin-ai/ui";
import { TransactionDialog } from "@/features/transactions/components";
import { SearchDropdown } from "@/features/search/components/SearchDropdown";
import { AppearanceSync, useWorkspace } from "@/providers";
import { FEATURE_FLAGS } from "@/lib/app-constants";
import { APP_ROUTES } from "@/lib/routes";
import { ProfileMenu } from "@/components/ProfileMenu";
import { NotificationsMenu } from "@/components/NotificationsMenu";
import { PrivacyToggle } from "@/components/PrivacyToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useSidebarState } from "@/hooks";
import { AIInsightFloatingWidget } from "@/features/ai-advisor/components";
import { WorkspaceSwitcher } from "@/features/workspaces/components";
import { APP_VERSION } from "@/lib/constants/version";
import { UI_COPY } from "@/lib/ui-copy";
import { useMenuItems } from "@/features/dashboard/api/getMenuItems";

function CustomLinkComponent({
  href,
  children,
  className,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);

  const { isCollapsed, toggleCollapse } = useSidebarState();
  const { isReadOnly } = useWorkspace();
  const { data: menuItems, isPending: menuItemsLoading, isError: menuItemsError } = useMenuItems();

  const visibleMenuItems = useMemo(
    () => (menuItems ?? []).filter((item) => FEATURE_FLAGS.LOANS || item.href !== APP_ROUTES.LOANS),
    [menuItems],
  );

  // Close mobile drawer on route transition during render
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  const sidebar = useMemo(
    () => (
      <Sidebar
        pathname={pathname}
        LinkComponent={CustomLinkComponent}
        menuItems={visibleMenuItems}
        menuItemsLoading={menuItemsLoading}
        menuItemsError={menuItemsError}
        collapsed={isCollapsed}
        version={APP_VERSION}
      />
    ),
    [pathname, visibleMenuItems, menuItemsLoading, menuItemsError, isCollapsed],
  );

  const topbar = useMemo(
    () => (
      <TopBar
        actions={<PrivacyToggle />}
        themeToggle={<ThemeToggle />}
        onMenuClick={() => setIsMobileMenuOpen(true)}
        onToggleSidebar={toggleCollapse}
        isSidebarCollapsed={isCollapsed}
        workspaceMenu={<WorkspaceSwitcher />}
        notificationsMenu={<NotificationsMenu />}
        profileMenu={<ProfileMenu />}
        onAddTransactionClick={isReadOnly ? undefined : () => setIsDialogOpen(true)}
        searchQuery={searchQuery}
        searchPlaceholder={UI_COPY.SEARCH.PLACEHOLDER}
        addTransactionLabel={UI_COPY.DASHBOARD.PAGE.ADD_TRANSACTION}
        cancelLabel={UI_COPY.COMMON.ACTIONS.CANCEL}
        onSearchChange={FEATURE_FLAGS.SEARCH ? (val) => setSearchQuery(val) : undefined}
      />
    ),
    [isCollapsed, toggleCollapse, isReadOnly, searchQuery],
  );

  return (
    <>
      <AppearanceSync />
      <AppShell sidebar={sidebar} topbar={topbar}>
        {/* Mobile Navigation Drawer */}
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetContent side="left" className="fn-mobile-drawer">
            <SheetTitle className="dl-sr-only">{UI_COPY.COMMON.ACTIONS.NAVIGATION_MENU}</SheetTitle>
            <Sidebar
              pathname={pathname}
              LinkComponent={CustomLinkComponent}
              menuItems={menuItems ?? []}
              menuItemsLoading={menuItemsLoading}
              menuItemsError={menuItemsError}
              isMobile
              version={APP_VERSION}
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
          </SheetContent>
        </Sheet>
        {/* Search results dropdown — floats above content */}
        {searchQuery.trim().length >= 2 && (
          <div ref={searchRef} className="fn-topbar-search-wrap">
            <div className="fn-topbar-search-inner">
              <SearchDropdown query={searchQuery} onClose={() => setSearchQuery("")} />
            </div>
          </div>
        )}
        {children}
      </AppShell>
      <TransactionDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      <AIInsightFloatingWidget />
    </>
  );
}
