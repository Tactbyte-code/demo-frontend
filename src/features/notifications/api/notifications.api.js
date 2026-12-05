import api from "@/lib/axios";

// Get notifications with pagination
export const getNotifications = async (page = 1, pageSize = 10) => {
    const response = await api.get("/notifications", {
        params: {
            page,
            page_size: pageSize,
        },
    });

    return response.data;
};

// Get unread notification count
export const getUnreadCount = async () => {
    const response = await api.get("/notifications/unread-count");

    return response.data;
};

// Mark a notification as read
export const markNotificationAsRead = async (notificationId) => {
    const response = await api.patch(`/notifications/${notificationId}/read`);

    return response.data;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
    const response = await api.patch("/notifications/read-all");

    return response.data;
};

// Delete a notification
export const deleteNotification = async (notificationId) => {
    const response = await api.delete(`/notifications/${notificationId}`);

    return response.data;
};

// Delete all notifications
export const deleteAllNotifications = async () => {
    const response = await api.delete("/notifications");

    return response.data;
};
