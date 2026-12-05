"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
    Bell,
    CheckCheck,
    Trash2,
    Wallet,
    MessageSquare,
    Smartphone,
    Lightbulb,
    Loader2,
    BellRing,
    X,
} from "lucide-react";
import { useGetUnreadCount } from "@/features/notifications/hooks/useGetUnreadCount";
import { useMarkNotificationAsRead } from "@/features/notifications/hooks/useMarkNotificationAsRead";
import { useMarkAllNotificationsAsRead } from "@/features/notifications/hooks/useMarkAllNotificationsAsRead";
import { useDeleteNotification } from "@/features/notifications/hooks/useDeleteNotification";
import { useGetNotifications } from "@/features/notifications/hooks/useGetNotifications";

const getNotificationIcon = (type) => {
    switch (type) {
        case "CREDIT_PURCHASE":
            return Wallet;

        case "REDDIT_ANALYSIS":
            return MessageSquare;

        case "PLAYSTORE_ANALYSIS":
            return Smartphone;

        case "VALIDATE_IDEA":
            return Lightbulb;

        default:
            return BellRing;
    }
};

const formatNotificationDate = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
    });
};

const getNotificationList = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.notifications)) return response.notifications;
    if (Array.isArray(response?.items)) return response.items;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.notifications)) {
        return response.data.notifications;
    }

    return [];
};

const getUnreadTotal = (response) => {
    return (
        response?.unread_count ??
        response?.count ??
        response?.data?.unread_count ??
        response?.data?.count ??
        0
    );
};

export default function NotificationBell() {
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);

    const {
        data: notificationsData,
        isLoading: isNotificationsLoading,
    } = useGetNotifications(1, 10);

    const {
        data: unreadData,
    } = useGetUnreadCount();

    const markAsReadMutation = useMarkNotificationAsRead();
    const markAllAsReadMutation = useMarkAllNotificationsAsRead();
    const deleteNotificationMutation = useDeleteNotification();

    const notifications = useMemo(
        () => getNotificationList(notificationsData),
        [notificationsData]
    );

    const unreadCount = getUnreadTotal(unreadData);

    const handleNotificationClick = (notification) => {
        if (!notification.is_read) {
            markAsReadMutation.mutate(notification.id);
        }

        setIsOpen(false);

        if (notification.action_url) {
            router.push(notification.action_url);
        }
    };

    const handleMarkAllAsRead = () => {
        markAllAsReadMutation.mutate();
    };

    const handleDelete = (event, notificationId) => {
        event.stopPropagation();
        deleteNotificationMutation.mutate(notificationId);
    };

    return (
        <div className="relative">
            {/* Notification Trigger */}
            <button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                aria-label="Notifications"
                aria-expanded={isOpen}
                className={`relative flex h-10 w-10 items-center justify-center rounded-md transition-colors ${isOpen
                        ? "bg-orange-100 text-[#E65A24]"
                        : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                    }`}
            >
                <Bell size={19} strokeWidth={1.8} />

                {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#E65A24] px-1 text-[9px] font-bold leading-none text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Notification Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Mobile Backdrop */}
                        <div
                            className="fixed inset-0 z-40 bg-black/10 sm:hidden"
                            onClick={() => setIsOpen(false)}
                        />

                        <motion.div
                            initial={{
                                opacity: 0,
                                y: -6,
                                scale: 0.98,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                            }}
                            exit={{
                                opacity: 0,
                                y: -6,
                                scale: 0.98,
                            }}
                            transition={{ duration: 0.16 }}
                            className="absolute right-0 top-full z-50 mt-2 flex w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3.5">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">
                                        Notifications
                                    </h3>

                                    <p className="mt-0.5 text-[11px] text-gray-500">
                                        {unreadCount > 0
                                            ? `${unreadCount} unread notifications`
                                            : "You're all caught up"}
                                    </p>
                                </div>

                                <div className="flex items-center gap-1">
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleMarkAllAsRead}
                                            disabled={markAllAsReadMutation.isPending}
                                            title="Mark all as read"
                                            className="flex h-8 items-center gap-1.5 rounded-sm px-2 text-[11px] font-medium text-[#D94B19] transition-colors hover:bg-orange-50 disabled:opacity-50"
                                        >
                                            {markAllAsReadMutation.isPending ? (
                                                <Loader2
                                                    size={13}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <CheckCheck size={14} />
                                            )}

                                            Mark all read
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        aria-label="Close notifications"
                                        className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                                    >
                                        <X size={15} />
                                    </button>
                                </div>
                            </div>

                            {/* Notification List */}
                            <div className="max-h-[390px] overflow-y-auto">
                                {isNotificationsLoading ? (
                                    <div className="flex flex-col items-center justify-center gap-2 py-12">
                                        <Loader2
                                            size={20}
                                            className="animate-spin text-[#E65A24]"
                                        />

                                        <p className="text-xs text-gray-400">
                                            Loading notifications...
                                        </p>
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50">
                                            <Bell
                                                size={21}
                                                className="text-[#E65A24]"
                                            />
                                        </div>

                                        <p className="text-sm font-medium text-gray-800">
                                            No notifications yet
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            We'll notify you when there's something new.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {notifications.map((notification) => {
                                            const Icon = getNotificationIcon(
                                                notification.type
                                            );

                                            return (
                                                <div
                                                    key={notification.id}
                                                    onClick={() =>
                                                        handleNotificationClick(notification)
                                                    }
                                                    className={`group relative flex cursor-pointer gap-3 px-4 py-3.5 transition-colors hover:bg-gray-50 ${!notification.is_read
                                                            ? "bg-orange-50/40"
                                                            : "bg-white"
                                                        }`}
                                                >
                                                    {/* Icon */}
                                                    <div className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-orange-100">
                                                        <Icon
                                                            size={17}
                                                            className="text-[#E65A24]"
                                                            strokeWidth={1.8}
                                                        />

                                                        {!notification.is_read && (
                                                            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#E65A24]" />
                                                        )}
                                                    </div>

                                                    {/* Content */}
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-xs font-semibold leading-5 text-gray-900">
                                                                {notification.title}
                                                            </p>

                                                            <span className="shrink-0 pt-0.5 text-[10px] text-gray-400">
                                                                {formatNotificationDate(
                                                                    notification.created_at
                                                                )}
                                                            </span>
                                                        </div>

                                                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-[18px] text-gray-500">
                                                            {notification.message}
                                                        </p>
                                                    </div>

                                                    {/* Delete */}
                                                    <button
                                                        type="button"
                                                        onClick={(event) =>
                                                            handleDelete(
                                                                event,
                                                                notification.id
                                                            )
                                                        }
                                                        disabled={
                                                            deleteNotificationMutation.isPending
                                                        }
                                                        title="Delete notification"
                                                        aria-label="Delete notification"
                                                        className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-sm text-gray-300 opacity-0 transition-all hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 focus:opacity-100 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="border-t border-gray-100 p-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        router.push("/notifications");
                                    }}
                                    className="flex w-full items-center justify-center gap-2 rounded-sm cursor-pointer hover:outline hover:outline-orange-200 py-2.5 text-xs font-semibold text-[#D94B19] transition-colors hover:bg-orange-50"
                                >
                                    View all notifications
                                    <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}