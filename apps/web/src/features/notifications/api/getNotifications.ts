import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS, QUERY_KEYS } from "@fin-ai/shared-types";
import { apiClient } from "@/lib/api-client";
import { NOTIFICATIONS_POLL_INTERVAL_MS } from "@/lib/app-constants";

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  data?: Record<string, unknown> | null;
  createdAt: string;
}

export const notificationsQueryKey = () => QUERY_KEYS.NOTIFICATIONS.ALL;

export function useNotifications(limit = 20) {
  return useQuery<NotificationItem[]>({
    queryKey: notificationsQueryKey(),
    queryFn: () =>
      apiClient.get<NotificationItem[]>(`${API_ENDPOINTS.NOTIFICATIONS.BASE}?limit=${limit}`),
    refetchInterval: NOTIFICATIONS_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}
