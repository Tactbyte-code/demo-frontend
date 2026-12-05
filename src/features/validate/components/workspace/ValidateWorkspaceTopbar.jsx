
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
import NotificationBell from "@/components/shared/NotificationBell";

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

                <NotificationBell />
            </div>
        </header>
    );
}