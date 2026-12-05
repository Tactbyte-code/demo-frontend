import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAllNotifications } from "../api/notifications.api";
import { notificationKeys } from "./notifications.keys";

export const useDeleteAllNotifications = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteAllNotifications,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: notificationKeys.all,
            });
        },
    });
};
