import { useQuery } from "@tanstack/react-query";
import { getUnreadCount } from "../api/notifications.api";
import { notificationKeys } from "./notifications.keys";

export const useGetUnreadCount = () => {
    return useQuery({
        queryKey: notificationKeys.unreadCount(),
        queryFn: getUnreadCount,
        staleTime: 30 * 1000,
    });
};
