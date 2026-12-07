export const notificationKeys = {
    all: ["notifications"],
    lists: () => [...notificationKeys.all, "list"],
    list: (page, pageSize) => [
        ...notificationKeys.lists(),
        page,
        pageSize,
    ],
    unreadCount: () => [...notificationKeys.all, "unread-count"],
};