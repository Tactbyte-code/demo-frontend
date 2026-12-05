"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useParams } from "next/navigation";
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
import { getQuery } from "@/lib/api/playstore";
import { useCreditStore } from "@/store/useCreditStore";
import NotificationBell from "@/components/shared/NotificationBell";

const SAMPLE_NOTIFICATIONS = [
    {
        id: 1,
        icon: Sparkles,
        title: "Play Store analysis ready",
        desc: "Your latest app analysis report has finished generating.",
        time: "2m ago",
        unread: true,
    },
    {
        id: 2,
        icon: FileText,
        title: "New review insights added",
        desc: "Fresh user review insights are available for your analyzed app.",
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
            if (ref.current && !ref.current.contains(e.target)) handler();
        };

        document.addEventListener("mousedown", listener);

        return () => document.removeEventListener("mousedown", listener);
    }, [ref, handler]);
}

export default function PlaystoreWorkspaceTopbar({
    // onTopUp,
    onDownloadPDF,
    notifications = SAMPLE_NOTIFICATIONS,
}) {
    const pathname = usePathname();
    const params = useParams();

    const credits = useCreditStore((state) => state.credits);

    const actionsRef = useRef(null);

    const [notifOpen, setNotifOpen] = useState(false);
    const [exportOpen, setExportOpen] = useState(false);
    const [items, setItems] = useState(notifications);
    const [analysisTitle, setAnalysisTitle] = useState("");

    useClickOutside(actionsRef, () => {
        setNotifOpen(false);
        setExportOpen(false);
    });

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                setNotifOpen(false);
                setExportOpen(false);
            }
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const crumbs = useMemo(
        () => pathname.split("/").filter(Boolean).map(formatSegment),
        [pathname]
    );

    const pageTitle = crumbs[crumbs.length - 1] || "Workspace";

    // Fetch the app name for the current Play Store analysis.
    useEffect(() => {
        const queryId = params?.queryId;

        const isAnalysisPage =
            pathname.startsWith("/playstore/") &&
            !!queryId &&
            queryId !== "analysis";

        if (!isAnalysisPage) {
            setAnalysisTitle("");
            return;
        }

        let isActive = true;

        const fetchAnalysis = async () => {
            try {
                const response = await getQuery(queryId);
                const data = response?.data ?? response;

                const appName =
                    data?.app_name ||
                    data?.app_title ||
                    data?.app?.title ||
                    data?.app?.name ||
                    data?.query ||
                    data?.search_query;

                if (isActive) {
                    setAnalysisTitle(appName || "");
                }
            } catch (error) {
                console.error(
                    "Failed to fetch Play Store analysis details:",
                    error
                );
            }
        };

        setAnalysisTitle("");
        fetchAnalysis();

        return () => {
            isActive = false;
        };
    }, [params?.queryId, pathname]);

    const unreadCount = items.filter((n) => n.unread).length;

    const markAllRead = () =>
        setItems((prev) => prev.map((n) => ({ ...n, unread: false })));

    const handleDownloadPDF = () => {
        setExportOpen(false);

        if (onDownloadPDF) {
            onDownloadPDF();
            return;
        }

        window.print();
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DCEBE0] bg-white/90 px-5 backdrop-blur-md sm:px-8">
            {/* Left: page title */}
            <div className="min-w-0">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#142B1B]">
                        {analysisTitle || pageTitle}
                    </p>

                    <span className="hidden items-center gap-1.5 rounded-full bg-[#E5F5E9] px-2 py-0.5 text-[10px] font-semibold text-[#188038] sm:inline-flex">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#34A853]" />
                        Live
                    </span>
                </div>
            </div>

            {/* Right: credits, notifications and export */}
            <div
                ref={actionsRef}
                className="flex shrink-0 items-center gap-2 sm:gap-3"
            >
                {/* Credits display */}
                <div className="flex shrink-0 items-center">
                    <button
                        type="button"
                        // onClick={onTopUp}
                        title="Top up credits"
                        className="flex items-center gap-2 rounded-md border border-[#CFE5D4] bg-[#F1F9F3] px-2 py-2 transition hover:border-[#34A853] hover:bg-[#E5F5E9]"
                    >
                        <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-white text-[#188038] shadow-sm">
                            <Coins size={15} />
                        </div>

                        <div className="flex flex-col items-start">
                            <span className="text-xs font-bold leading-4 tabular-nums text-[#142B1B]">
                                {typeof credits === "number"
                                    ? credits.toLocaleString()
                                    : "—"}
                            </span>
                            <span className="text-[10px] font-medium leading-3 text-[#718477]">
                                Credits
                            </span>
                        </div>
                    </button>
                </div>

                {/* Export dropdown */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setExportOpen((prev) => !prev);
                            setNotifOpen(false);
                        }}
                        aria-expanded={exportOpen}
                        className={`flex items-center gap-2 rounded-md border px-2 py-1.5 transition ${exportOpen
                            ? "border-[#B8DCC2] bg-[#E5F5E9]"
                            : "border-[#CFE5D4] bg-[#F1F9F3] hover:border-[#9BCDA7] hover:bg-[#E5F5E9]"
                            }`}
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[#188038] shadow-sm">
                            <Share2 size={16} />
                        </div>

                        <div className="hidden text-left sm:block">
                            <p className="text-xs font-semibold leading-4 text-[#142B1B]">
                                Export
                            </p>
                            <p className="text-[10px] leading-4 text-[#718477]">
                                Download or share
                            </p>
                        </div>

                        <ChevronDown
                            size={14}
                            className={`ml-1 text-[#718477] transition-transform ${exportOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    <AnimatePresence>
                        {exportOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                                transition={{ duration: 0.16 }}
                                className="absolute right-0 top-full z-50 mt-3 w-56 origin-top-right overflow-hidden rounded-lg border border-[#DCEBE0] bg-white p-1.5 shadow-2xl shadow-[#142B1B]/10"
                            >
                                <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#91A196]">
                                    Export report
                                </p>

                                <button
                                    type="button"
                                    onClick={handleDownloadPDF}
                                    className="group flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition hover:bg-[#F1F9F3] hover:outline hover:outline-emerald-300"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-transparent bg-[#E5F5E9] text-[#188038] shadow-sm transition-colors group-hover:border-[#CFE5D4] group-hover:bg-white">
                                        <Download size={16} />
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold text-[#142B1B]">
                                            Download PDF
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[#718477]">
                                            Save report as PDF
                                        </p>
                                    </div>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Vertical separator */}
                <div className="mx-1 h-8 w-px bg-[#E2EAE4]" />

                <NotificationBell />
            </div>
        </header>
    );
}
