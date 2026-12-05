"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import {
    Coins,
    Sparkles,
    FileText,
    Download,
    ChevronDown,
    Share2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetQuery } from "@/features/reddit/hooks/useGetQuery";
import { useCreditStore } from "@/store/useCreditStore";
import NotificationBell from "@/components/shared/NotificationBell";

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
            return;
        }

        window.print();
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
                        className="hidden items-center gap-2 rounded-md border border-[#FFD5C2] bg-[#FFF5F0] px-1.5 py-1.5 transition hover:border-[#FFB999] hover:bg-[#FFECE3] sm:flex"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-white text-[#FF4500]">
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
                        className={`flex items-center gap-2 rounded-md border px-1.5 py-1.5 transition ${exportOpen
                            ? "border-[#FFB999] bg-[#FFECE3]"
                            : "border-[#FFD5C2] bg-[#FFF5F0] hover:border-[#FFB999] hover:bg-[#FFECE3]"
                            }`}
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[#FF4500]">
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
                                className="absolute right-0 top-full mt-1 w-56 origin-top-right overflow-hidden rounded-md border border-[#FFE0D2] bg-white p-1.5 shadow-2xl shadow-orange-900/10"
                            >
                                <button
                                    type="button"
                                    onClick={handleDownloadPDF}
                                    className="group flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-left transition hover:bg-[#FFF5F0]"
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-transparent bg-[#FFF5F0] text-[#FF4500] transition group-hover:border-[#FFD5C2] group-hover:bg-white">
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

                <NotificationBell />
            </div>
        </header>
    );
}
