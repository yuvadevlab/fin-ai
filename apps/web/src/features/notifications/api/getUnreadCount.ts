import { useQuery } from "@tanstack/react-query";
import { API_ENDPOINTS, QUERY_KEYS } from "@fin-ai/shared-types";
import { apiClient } from "@/lib/api-client";
import { NOTIFICATIONS_POLL_INTERVAL_MS } from "@/lib/app-constants";

export const unreadNotificationsCountQueryKey = () => QUERY_KEYS.NOTIFICATIONS.UNREAD_COUNT;

export function useUnreadNotificationsCount() {
  return useQuery<{ count: number }>({
    queryKey: unreadNotificationsCountQueryKey(),
    queryFn: () => apiClient.get<{ count: number }>(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT),
    refetchInterval: NOTIFICATIONS_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}
