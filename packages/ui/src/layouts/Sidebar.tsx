import React from "react";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import {
  Button,
  cn,
  LegalFooter,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@yuva-devlab/ui";
import { SidebarItem, type NavItem } from "./SidebarItem";
import { IconMap, type DbMenuItem } from "./sidebarNavItems";
import { FinAILogo } from "../components/FinAILogo";
import { UI_COPY_CONSTANTS } from "../constants/ui-copy.constants";

export { type DbMenuItem };

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  pathname: string;
  LinkComponent?: React.ComponentType<{
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    "aria-current"?: "page";
    "aria-label"?: string;
  }>;
  menuItems: DbMenuItem[];
  menuItemsLoading?: boolean;
  menuItemsError?: boolean;
  onNavigate?: () => void;
  isMobile?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  version?: string;
}

const DefaultLink = ({
  href,
  children,
  className,
  onClick,
  ...rest
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) => (
  <a href={href} className={className} onClick={onClick} {...rest}>
    {children}
  </a>
);

export function Sidebar({
  pathname,
  LinkComponent: Link = DefaultLink,
  menuItems,
  menuItemsLoading = false,
  menuItemsError = false,
  onNavigate,
  isMobile = false,
  collapsed = false,
  onToggleCollapse,
  version,
  className,
  ...props
}: SidebarProps) {
  const isRail = !isMobile && collapsed;

  const menuGroups = React.useMemo(() => {
    const groups = new Map<string, { label: string; items: NavItem[] }>();

    for (const item of [...menuItems].sort((left, right) => left.order - right.order)) {
      const groupName = item.group.trim();
      if (!item.isActive || !groupName) continue;

      const groupKey = groupName.toUpperCase();
      const group = groups.get(groupKey) ?? {
        label: formatGroupLabel(groupName),
        items: [],
      };
      group.items.push({
        href: item.href,
        label: item.label,
        icon: IconMap[item.icon] ?? IconMap.LayoutDashboard,
      });
      groups.set(groupKey, group);
    }

    return Array.from(groups, ([key, group]) => ({ key, ...group }));
  }, [menuItems]);

  const copy = UI_COPY_CONSTANTS.SIDEBAR;
  const homeHref = menuGroups[0]?.items[0]?.href;

  return (
    <TooltipProvider delayDuration={150}>
      <aside
        aria-label={copy.NAV_ARIA}
        className={cn(
          "fin-ai-sidebar",
          !isMobile
            ? [
                "fin-ai-sidebar--desktop",
                isRail ? "fin-ai-sidebar--collapsed" : "fin-ai-sidebar--expanded",
              ]
            : "fin-ai-sidebar--mobile",
          className,
        )}
        {...props}
      >
        {/* Header / Brand */}
        <div className={cn("fn-sidebar-header", isRail && "fn-sidebar-header--collapsed")}>
          {homeHref ? (
            <Link
              href={homeHref}
              onClick={onNavigate}
              aria-label={copy.BRAND_ARIA}
              className="fn-sidebar-brand fn-sidebar-brand--link"
            >
              <FinAILogo compact showName={!isRail} />
            </Link>
          ) : (
            <div className="fn-sidebar-brand" role="img" aria-label={copy.BRAND_ARIA}>
              <FinAILogo compact showName={!isRail} />
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label={copy.MAIN_NAV_ARIA}
          aria-busy={menuItemsLoading}
          className={cn("fn-sidebar-nav", isRail && "fn-sidebar-nav--collapsed")}
        >
          {menuGroups.map((group, index) => (
            <div
              key={group.key}
              className={cn("fn-sidebar-nav-group", index > 0 && "fn-sidebar-nav-group--secondary")}
            >
              {!isRail ? (
                <div className="fn-sidebar-nav-heading">{group.label}</div>
              ) : (
                <Separator className="fn-sidebar-separator" />
              )}

              {group.items.map((item) => (
                <SidebarItem
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  isRail={isRail}
                  onNavigate={onNavigate}
                  LinkComponent={Link}
                />
              ))}
            </div>
          ))}
          {!menuGroups.length && !menuItemsError && (
            <p className="fn-sidebar-nav-status" aria-live="polite">
              {menuItemsLoading ? copy.NAV_LOADING : copy.NAV_EMPTY}
            </p>
          )}
          {menuItemsError && (
            <p className="fn-sidebar-nav-status fn-sidebar-nav-status--error" role="alert">
              {copy.NAV_LOAD_ERROR}
            </p>
          )}
        </nav>

        {/* Legal & Attribution Footer */}
        {!isRail && (
          <div className="fn-sidebar-legal-wrap">
            <LegalFooter
              variant="sidebar"
              appName={UI_COPY_CONSTANTS.BRAND.NAME}
              version={version}
            />
          </div>
        )}

        {/* Desktop / Tablet Collapse Toggle Footer */}
        {!isMobile && onToggleCollapse && (
          <div className="fn-sidebar-collapse-wrap">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggleCollapse}
                  className={cn(
                    "fn-sidebar-collapse-btn",
                    isRail && "fn-sidebar-collapse-btn--rail",
                  )}
                  aria-label={isRail ? copy.EXPAND_ARIA : copy.COLLAPSE_ARIA}
                  aria-expanded={!isRail}
                >
                  {isRail ? (
                    <PanelLeft className="fn-icon-md" aria-hidden="true" />
                  ) : (
                    <>
                      <PanelLeftClose className="fn-icon-md" aria-hidden="true" />
                      <span>{copy.COLLAPSE_TEXT}</span>
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={12}>
                <p className="fn-sidebar-collapse-text">
                  {isRail ? copy.EXPAND_ARIA : copy.COLLAPSE_ARIA}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        )}
      </aside>
    </TooltipProvider>
  );
}

function formatGroupLabel(groupName: string): string {
  return groupName
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join(" ");
}
