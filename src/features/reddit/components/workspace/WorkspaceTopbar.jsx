
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import {
    Bell,
    Coins,
    CheckCheck,
    Sparkles,
    FileText,
    Download,
    ChevronDown,
    Share2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetQuery } from "@/features/reddit/hooks/useGetQuery";
import { useCreditStore } from "@/store/useCreditStore";

const SAMPLE_NOTIFICATIONS = [
    {
        id: 1,
        icon: Sparkles,
        title: "Reddit analysis ready",
        desc: "Your latest Reddit analysis has finished generating.",
        time: "2m ago",
        unread: true,
    },
    {
        id: 2,
        icon: FileText,
        title: "New insights discovered",
        desc: "New discussions and market signals were added to your analysis.",
        time: "1h ago",
        unread: true,
    },
    {
        id: 3,
        icon: Coins,
        title: "Credits topped up",
        desc: "Your credit balance was updated successfully.",
        time: "Yesterday",
        unread: false,
    },
];

const formatSegment = (segment) =>
    segment
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

function useClickOutside(ref, handler) {
    useEffect(() => {
        const listener = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                handler();
            }
        };

        document.addEventListener("mousedown", listener);

        return () => {
            document.removeEventListener("mousedown", listener);
        };
    }, [ref, handler]);
}

export default function RedditWorkspaceTopbar({
    onTopUp,
    onDownloadPDF,
    notifications = SAMPLE_NOTIFICATIONS,
}) {
    const pathname = usePathname();
    const params = useParams();

    const exportRef = useRef(null);
    const notifRef = useRef(null);

    const [exportOpen, setExportOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [items, setItems] = useState(notifications);

    const queryId = params?.queryId || params?.id;

    const isAnalysisPage =
        pathname.startsWith("/reddit/") &&
        !!queryId &&
        queryId !== "analysis";

    const { data: queryResponse } = useGetQuery(
        isAnalysisPage ? queryId : null
    );

    const credits = useCreditStore((state) => state.credits);

    useClickOutside(exportRef, () => setExportOpen(false));
    useClickOutside(notifRef, () => setNotifOpen(false));

    // Close dropdowns with Escape
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                setExportOpen(false);
                setNotifOpen(false);
            }
        };

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };
    }, []);

    const queryData = queryResponse?.data ?? queryResponse;

    const analysisTitle =
        queryData?.search_query ||
        queryData?.query ||
        queryData?.searchQuery ||
        "";

    const crumbs = useMemo(
        () => pathname.split("/").filter(Boolean).map(formatSegment),
        [pathname]
    );

    const pageTitle = crumbs[crumbs.length - 1] || "Workspace";

    const unreadCount = items.filter((n) => n.unread).length;

    const markAllRead = () => {
        setItems((prev) =>
            prev.map((n) => ({ ...n, unread: false }))
        );
    };

    const handleDownloadPDF = () => {
        setExportOpen(false);

        if (onDownloadPDF) {
            onDownloadPDF();
        } else {
            window.print();
        }
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DCEBE0] bg-white/80 px-5 backdrop-blur-md sm:px-8">
            {/* Left: Query title */}
            <div className="min-w-0">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#142B1B]">
                        {isAnalysisPage
                            ? analysisTitle || "Reddit Analysis"
                            : pageTitle}
                    </p>

                    <span className="hidden items-center gap-1.5 rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[10px] font-semibold text-[#188038] sm:inline-flex">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
                        Live
                    </span>
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
                {/* Credits */}
                {typeof credits === "number" && (
                    <button
                        type="button"
                        onClick={onTopUp}
                        title="Top up credits"
                        className="hidden items-center gap-2 rounded-lg border border-[#FFD5C2] bg-[#FFF5F0] px-3 py-1.5 transition hover:border-[#FFB999] hover:bg-[#FFECE3] sm:flex"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[#FF4500]">
                            <Coins size={15} />
                        </span>

                        <span className="flex flex-col items-start leading-tight">
                            <span className="text-xs font-bold text-[#291714]">
                                {credits.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-medium text-[#A66B55]">
                                Credits
                            </span>
                        </span>
                    </button>
                )}

                {/* Export dropdown */}
                <div ref={exportRef} className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setExportOpen((prev) => !prev);
                            setNotifOpen(false);
                        }}
                        aria-expanded={exportOpen}
                        className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 transition ${exportOpen
                                ? "border-[#FFB999] bg-[#FFECE3]"
                                : "border-[#FFD5C2] bg-[#FFF5F0] hover:border-[#FFB999] hover:bg-[#FFECE3]"
                            }`}
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#FF4500]">
                            <Share2 size={16} />
                        </span>

                        <span className="hidden flex-col items-start leading-tight sm:flex">
                            <span className="text-xs font-semibold text-[#291714]">
                                Export
                            </span>
                            <span className="text-[10px] text-[#A66B55]">
                                Download or share
                            </span>
                        </span>

                        <ChevronDown
                            size={14}
                            className={`text-[#A66B55] transition-transform ${exportOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    <AnimatePresence>
                        {exportOpen && (
                            <motion.div
                                initial={{
                                    opacity: 0,
                                    y: -6,
                                    scale: 0.97,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -6,
                                    scale: 0.97,
                                }}
                                transition={{ duration: 0.16 }}
                                className="absolute right-0 top-full mt-2 w-56 origin-top-right overflow-hidden rounded-xl border border-[#FFE0D2] bg-white p-1.5 shadow-2xl shadow-orange-900/10"
                            >
                                <button
                                    type="button"
                                    onClick={handleDownloadPDF}
                                    className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition hover:bg-[#FFF5F0]"
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent bg-[#FFF5F0] text-[#FF4500] transition group-hover:border-[#FFD5C2] group-hover:bg-white">
                                        <Download size={15} />
                                    </span>

                                    <span className="flex flex-col">
                                        <span className="text-xs font-semibold text-[#291714]">
                                            Download PDF
                                        </span>
                                        <span className="text-[10px] text-[#A66B55]">
                                            Save report as PDF
                                        </span>
                                    </span>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Vertical separator */}
                <div className="mx-1 hidden h-7 w-px bg-[#FFE0D2] sm:block" />

                {/* Notifications */}
                <div ref={notifRef} className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setNotifOpen((prev) => !prev);
                            setExportOpen(false);
                        }}
                        aria-label="Notifications"
                        aria-expanded={notifOpen}
                        className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition ${notifOpen
                                ? "bg-[#FFECE3] text-[#FF4500]"
                                : "text-slate-500 hover:bg-[#FFF5F0] hover:text-[#FF4500]"
                            }`}
                    >
                        <Bell size={19} />

                        {unreadCount > 0 && (
                            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF4500] px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    <AnimatePresence>
                        {notifOpen && (
                            <motion.div
                                initial={{
                                    opacity: 0,
                                    y: -6,
                                    scale: 0.97,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -6,
                                    scale: 0.97,
                                }}
                                transition={{ duration: 0.16 }}
                                className="absolute right-0 top-full mt-2 w-80 origin-top-right overflow-hidden rounded-xl border border-[#FFE0D2] bg-white shadow-2xl shadow-orange-900/10"
                            >
                                <div className="flex items-center justify-between border-b border-[#FFE0D2] px-4 py-3">
                                    <p className="text-sm font-semibold text-[#291714]">
                                        Notifications
                                    </p>

                                    <button
                                        type="button"
                                        onClick={markAllRead}
                                        disabled={unreadCount === 0}
                                        className="flex items-center gap-1 text-xs font-medium text-[#FF4500] transition hover:text-[#D93800] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <CheckCheck size={14} />
                                        Mark all read
                                    </button>
                                </div>

                                <div className="max-h-80 overflow-y-auto">
                                    {items.length === 0 ? (
                                        <p className="px-4 py-8 text-center text-sm text-slate-400">
                                            You&apos;re all caught up.
                                        </p>
                                    ) : (
                                        items.map((n) => {
                                            const Icon = n.icon;

                                            return (
                                                <div
                                                    key={n.id}
                                                    className={`flex gap-3 px-4 py-3 transition hover:bg-[#FFF8F5] ${n.unread
                                                            ? "bg-[#FFFAF7]"
                                                            : ""
                                                        }`}
                                                >
                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFECE3] text-[#FF4500]">
                                                        {Icon && <Icon size={15} />}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-[13px] font-semibold text-[#291714]">
                                                                {n.title}
                                                            </p>

                                                            {n.unread && (
                                                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#FF4500]" />
                                                            )}
                                                        </div>

                                                        <p className="text-xs text-slate-500">
                                                            {n.desc}
                                                        </p>

                                                        <p className="mt-1 text-[10px] font-medium text-slate-400">
                                                            {n.time}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </header>
    );
}
