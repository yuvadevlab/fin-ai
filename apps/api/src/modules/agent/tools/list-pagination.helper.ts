import { AGENT_TOOL_LIMITS } from "@fin-ai/shared-types";

/** Pagination metadata shared by agent list tools. */
export interface ToolListPage<T> {
  items: T[];
  total: number;
  returned: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  truncated: boolean;
  notice?: string;
}

/** Clamp and paginate an in-memory list using the agent tool response contract. */
export function paginateToolItems<T>(
  items: readonly T[],
  page: number,
  requestedPageSize: number,
  itemLabel: string,
): ToolListPage<T> {
  const pageSize = Math.min(requestedPageSize, AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE);
  const offset = (page - 1) * pageSize;
  const pageItems = items.slice(offset, offset + pageSize);
  const hasMore = offset + pageItems.length < items.length;
  const truncated = requestedPageSize > pageSize || hasMore;

  return {
    items: pageItems,
    total: items.length,
    returned: pageItems.length,
    page,
    pageSize,
    hasMore,
    truncated,
    ...(truncated && {
      notice: `Showing ${pageItems.length} of ${items.length} ${itemLabel} (page ${page}, pageSize ${pageSize}). Request page=${page + 1} to continue.`,
    }),
  };
}
