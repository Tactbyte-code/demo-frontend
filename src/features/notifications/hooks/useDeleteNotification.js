import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteNotification } from "../api/notifications.api";
import { notificationKeys } from "./notifications.keys";

export const useDeleteNotification = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteNotification,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: notificationKeys.all,
            });
        },
    });
};
