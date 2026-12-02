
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
import { useGetQueries as useGetValidateQueries } from "@/features/validate/hooks/useGetQueries";
import { useCreditStore } from "@/store/useCreditStore";
import { useAuthStore } from "@/store/authStore";

const SAMPLE_NOTIFICATIONS = [
    {
        id: 1,
        icon: Sparkles,
        title: "Validation report ready",
        desc: "Your latest idea validation report has finished generating.",
        time: "2m ago",
        unread: true,
    },
    {
        id: 2,
        icon: FileText,
        title: "New market insights discovered",
        desc: "New market signals and opportunities were added to your analysis.",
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

export default function ValidateWorkspaceTopbar({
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

    const user = useAuthStore((state) => state.user);
    const userId = user?.id;

    const queryId = params?.queryId || params?.id;

    const isAnalysisPage =
        pathname.startsWith("/validate-idea/") &&
        !!queryId &&
        queryId !== "analysis" &&
        queryId !== "report";

    const { data: validateResponse } = useGetValidateQueries(
        userId,
        1,
        10,
        {
            enabled: !!userId && isAnalysisPage,
        }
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

    const validateQueries = Array.isArray(validateResponse?.items)
        ? validateResponse.items
        : [];

    const currentQuery = useMemo(
        () => validateQueries.find((query) => query.id === queryId),
        [validateQueries, queryId]
    );

    const analysisTitle =
        currentQuery?.idea ||
        currentQuery?.query ||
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
        window.print();
    };

    // const handleDownloadPDF = () => {
    //     setExportOpen(false);

    //     if (onDownloadPDF) {
    //         onDownloadPDF();
    //         return;
    //     }

    //     window.print();
    // };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E9DDF5] bg-white/80 px-5 backdrop-blur-md sm:px-8">
            {/* Left: Query title */}
            <div className="min-w-0">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#281344]">
                        {isAnalysisPage
                            ? analysisTitle || "Validate Idea"
                            : pageTitle}
                    </p>

                    <span className="hidden items-center gap-1.5 rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-semibold text-[#7E22CE] sm:inline-flex">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#A855F7]" />
                        Live
                    </span>
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex shrink-0 items-center gap-2">
                {/* Credits */}
                {typeof credits === "number" && (
                    <button
                        type="button"
                        onClick={onTopUp}
                        title="Top up credits"
                        className="hidden items-center gap-2 rounded-md border border-[#E9D5FF] bg-[#FAF5FF] px-1.5 py-1.5 transition hover:border-[#D8B4FE] hover:bg-[#F3E8FF] sm:flex"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-white text-[#7E22CE]">
                            <Coins size={15} />
                        </span>

                        <span className="flex flex-col items-start leading-tight">
                            <span className="text-xs font-bold text-[#281344]">
                                {credits.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-medium text-[#8B6BA8]">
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
                            ? "border-[#D8B4FE] bg-[#F3E8FF]"
                            : "border-[#E9D5FF] bg-[#FAF5FF] hover:border-[#D8B4FE] hover:bg-[#F3E8FF]"
                            }`}
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[#7E22CE]">
                            <Share2 size={16} />
                        </span>

                        <span className="hidden flex-col items-start leading-tight sm:flex">
                            <span className="text-xs font-semibold text-[#281344]">
                                Export
                            </span>
                            <span className="text-[10px] text-[#8B6BA8]">
                                Download or share
                            </span>
                        </span>

                        <ChevronDown
                            size={14}
                            className={`text-[#8B6BA8] transition-transform ${exportOpen ? "rotate-180" : ""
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
                                className="absolute right-0 top-full mt-1 w-56 origin-top-right overflow-hidden rounded-md border border-[#E9D5FF] bg-white p-1.5 shadow-2xl shadow-purple-900/10"
                            >
                                <button
                                    type="button"
                                    onClick={handleDownloadPDF}
                                    className="group flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-left transition hover:bg-[#FAF5FF]"
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-transparent bg-[#F3E8FF] text-[#7E22CE] transition group-hover:border-[#E9D5FF] group-hover:bg-white">
                                        <Download size={15} />
                                    </span>

                                    <span className="flex flex-col">
                                        <span className="text-xs font-semibold text-[#281344]">
                                            Download PDF
                                        </span>
                                        <span className="text-[10px] text-[#8B6BA8]">
                                            Save report as PDF
                                        </span>
                                    </span>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Vertical separator */}
                <div className="mx-1 hidden h-7 w-px bg-[#E9D5FF] sm:block" />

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
                            ? "bg-[#F3E8FF] text-[#7E22CE]"
                            : "text-slate-500 hover:bg-[#FAF5FF] hover:text-[#7E22CE]"
                            }`}
                    >
                        <Bell size={19} />

                        {unreadCount > 0 && (
                            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7E22CE] px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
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
                                className="absolute right-0 top-full mt-2 w-80 origin-top-right overflow-hidden rounded-xl border border-[#E9D5FF] bg-white shadow-2xl shadow-purple-900/10"
                            >
                                <div className="flex items-center justify-between border-b border-[#E9D5FF] px-4 py-3">
                                    <p className="text-sm font-semibold text-[#281344]">
                                        Notifications
                                    </p>

                                    <button
                                        type="button"
                                        onClick={markAllRead}
                                        disabled={unreadCount === 0}
                                        className="flex items-center gap-1 text-xs font-medium text-[#7E22CE] transition hover:text-[#6B21A8] disabled:cursor-not-allowed disabled:opacity-40"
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
                                                    className={`flex gap-3 px-4 py-3 transition hover:bg-[#FCF9FF] ${n.unread
                                                        ? "bg-[#FDFBFF]"
                                                        : ""
                                                        }`}
                                                >
                                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3E8FF] text-[#7E22CE]">
                                                        {Icon && <Icon size={15} />}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-[13px] font-semibold text-[#281344]">
                                                                {n.title}
                                                            </p>

                                                            {n.unread && (
                                                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#7E22CE]" />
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
