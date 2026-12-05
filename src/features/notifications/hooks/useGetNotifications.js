import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../api/notifications.api";
import { notificationKeys } from "./notifications.keys";

export const useGetNotifications = (page = 1, pageSize = 10) => {
    return useQuery({
        queryKey: notificationKeys.list(page, pageSize),
        queryFn: () => getNotifications(page, pageSize),
        staleTime: 30 * 1000,
    });
};