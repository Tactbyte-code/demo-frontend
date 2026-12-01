
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
    Menu,
    X,
    Loader2,
    LogOut,
    Settings,
    Headset,
    ChevronUp,
    UserRound,
    ChevronRight,
    MessageCircle,
    Lightbulb,
    Plus,
    Clock3,
    ArrowUpDown,
    Search,
    ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import WorkspaceCreditCard from "@/components/shared/WorkspaceCreditCard";
import { useCreditStore } from "@/store/useCreditStore";
import CreditPurchaseModal from "@/components/credits/CreditPurchaseModal";
import { useGetPlaystoreQueries } from "../../hooks/useGetPlaystoreQueries";

const labelClass = (collapsed) =>
    `overflow-hidden whitespace-nowrap transition-opacity duration-200 ${collapsed
        ? "pointer-events-none opacity-0"
        : "opacity-100 delay-100"
    }`;

const collapsibleLabelClass = (collapsed) =>
    `overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed
        ? "pointer-events-none max-w-0 opacity-0"
        : "max-w-[200px] opacity-100 delay-100"
    }`;

const otherWorkspaces = [
    {
        title: "Reddit Analysis",
        href: "/reddit",
        icon: MessageCircle,
    },
    {
        title: "Validate Idea",
        href: "/validate-idea",
        icon: Lightbulb,
    },
];

const sortOptions = [
    { value: "name-asc", label: "Name (A-Z)" },
    { value: "name-desc", label: "Name (Z-A)" },
    { value: "recent", label: "Most recent" },
    { value: "oldest", label: "Oldest first" },
];

export default function PlaystoreWorkspaceSidebar({
    collapsed,
    onToggle,
    onTopUp,
}) {
    const pathname = usePathname();
    const router = useRouter();

    const user = useAuthStore((state) => state.user);
    const userId = user?.uid ?? user?.id ?? null;

    const {
        data: analyses = [],
        isLoading: isLoadingAnalyses,
        isError: isAnalysesError,
    } = useGetPlaystoreQueries(userId, {
        enabled: !!userId,
    });

    const loading = useAuthStore((state) => state.loading);
    const clearAuth = useAuthStore((state) => state.clearAuth);

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showCreditPurchaseModal, setShowCreditPurchaseModal] =
        useState(false);

    const [sortBy, setSortBy] = useState("recent");
    const [sortMenuOpen, setSortMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const getAnalysisTitle = (item) =>
        item.app_name ||
        item.app_title ||
        item.app?.title ||
        item.app?.name ||
        item.query ||
        item.search_query ||
        "Play Store Analysis";

    const getAnalysisDate = (item) => {
        const dateValue =
            item.created_at ||
            item.createdAt ||
            item.created_on ||
            item.updated_at ||
            item.updatedAt;

        if (!dateValue) return 0;

        const timestamp = new Date(dateValue).getTime();

        return Number.isNaN(timestamp) ? 0 : timestamp;
    };

    const filteredAnalyses = useMemo(() => {
        const normalizedSearch = searchQuery.trim().toLowerCase();

        const filtered = analyses.filter((item) =>
            getAnalysisTitle(item)
                .toLowerCase()
                .includes(normalizedSearch)
        );

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case "name-asc":
                    return getAnalysisTitle(a).localeCompare(
                        getAnalysisTitle(b)
                    );

                case "name-desc":
                    return getAnalysisTitle(b).localeCompare(
                        getAnalysisTitle(a)
                    );

                case "oldest":
                    return getAnalysisDate(a) - getAnalysisDate(b);

                case "recent":
                default:
                    return getAnalysisDate(b) - getAnalysisDate(a);
            }
        });
    }, [analyses, searchQuery, sortBy]);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await signOut(auth);

            clearAuth();
            useCreditStore.getState().resetCredits();

            setUserMenuOpen(false);
            setMobileOpen(false);

            router.replace("/playstore");
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    const handleOpenAnalysis = (item) => {
        const queryId = item.id;
        const status = item.status?.toLowerCase();

        setMobileOpen(false);

        if (status === "completed") {
            router.push(`/playstore/${queryId}/report`);
        } else {
            router.push(`/playstore/${queryId}`);
        }
    };

    const handleSortChange = (value) => {
        setSortBy(value);
        setSortMenuOpen(false);
    };

    const handleSearchToggle = () => {
        setSearchOpen((previous) => {
            if (previous) {
                setSearchQuery("");
            }

            return !previous;
        });

        setSortMenuOpen(false);
    };

    const userName =
        user?.display_name ||
        user?.full_name ||
        "My Account";

    const userEmail = user?.email || "";
    const userPhoto = user?.photo_url || null;
    const userInitial = userName.charAt(0).toUpperCase();

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "completed":
                return "bg-[#34A853]";
            case "failed":
                return "bg-red-400";
            case "created":
            case "queued":
            case "pending":
            case "processing":
            case "running":
                return "bg-amber-400";
            default:
                return "bg-white/30";
        }
    };

    const activeSortLabel =
        sortOptions.find((option) => option.value === sortBy)?.label ||
        "Most recent";

    return (
        <>
            {/* Mobile Header */}
            <div className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-[#FFE0D5] bg-white px-4 lg:hidden">
                <Link
                    href="/"
                    className="group flex flex-row items-center gap-0 no-underline"
                >
                    <div className="relative h-13 w-13 shrink-0">
                        <Image
                            src="/images/logo-new-no-bg.png"
                            alt="Logo"
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-contain"
                            priority
                        />
                    </div>

                    <span className="bg-linear-to-r from-[#FF4500] via-[#FF5A1F] to-[#FF8A50] bg-clip-text text-xl font-bold tracking-tight whitespace-nowrap text-transparent">
                        ProblemPulseAI
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="rounded-lg p-2 text-[#B9380A] hover:bg-[#FFF1EB]"
                    aria-label={mobileOpen ? "Close menu" : "Open menu"}
                >
                    {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Mobile Overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                        onClick={() => setMobileOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: collapsed ? 72 : 280 }}
                transition={{
                    width: {
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                    },
                }}
                className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-visible bg-[#142B1B] max-lg:!w-[280px] ${mobileOpen
                    ? "translate-x-0"
                    : "-translate-x-full lg:translate-x-0"
                    }`}
                style={{ width: collapsed ? 72 : 280 }}
            >
                {/* Brand */}
                <div className="relative flex h-[73px] shrink-0 items-center px-3">
                    <Link
                        href="/playstore"
                        className="group flex w-full min-w-0 items-center gap-3 overflow-hidden"
                    >
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                            <Image
                                src="/images/logo-new-no-bg.png"
                                alt="ProblemPulse"
                                fill
                                className="object-contain p-1"
                                priority
                            />
                        </div>

                        <div
                            aria-hidden={collapsed}
                            className={`min-w-0 ${labelClass(collapsed)}`}
                        >
                            <span className="block text-[15px] font-bold tracking-tight text-white">
                                ProblemPulseAI
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Toggle */}
                    <button
                        type="button"
                        onClick={onToggle}
                        title={
                            collapsed
                                ? "Expand sidebar"
                                : "Collapse sidebar"
                        }
                        className="absolute top-1/2 -right-3 z-50 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#34A853]/30 bg-[#24432D] text-[#D5EBDD] shadow-md transition-colors hover:bg-[#188038] lg:flex"
                    >
                        <motion.span
                            animate={{ rotate: collapsed ? 0 : 180 }}
                            transition={{ duration: 0.25 }}
                            className="flex items-center justify-center"
                        >
                            <ChevronRight size={14} />
                        </motion.span>
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-2">
                    {loading ? (
                        <div className="flex justify-center px-2 py-3 text-[#B9DCC2]">
                            <Loader2 size={18} className="animate-spin" />
                        </div>
                    ) : (
                        <div className="flex min-h-0 flex-1 flex-col gap-3">

                            {/* Other Workspaces */}
                            <div className="shrink-0">
                                <div className="mb-2 flex h-5 items-center">
                                    {collapsed ? (
                                        <div className="mx-auto h-px w-6 bg-white/15" />
                                    ) : (
                                        <p className="px-3 text-[11px] font-semibold uppercase leading-none tracking-widest whitespace-nowrap text-[#B9DCC2]">
                                            Other Workspaces
                                        </p>
                                    )}
                                </div>

                                <nav className="flex flex-col gap-1.5">
                                    {otherWorkspaces.map((item) => {
                                        const Icon = item.icon;

                                        const isActive =
                                            pathname === item.href ||
                                            pathname.startsWith(`${item.href}/`);

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setMobileOpen(false)}
                                                title={collapsed ? item.title : undefined}
                                                aria-label={item.title}
                                                className={`group relative flex h-11 items-center overflow-hidden rounded-lg border text-sm font-medium transition-colors duration-200 ${collapsed
                                                    ? "mx-auto w-11 justify-center gap-0 px-0"
                                                    : "w-full min-w-0 gap-3 px-[14px]"
                                                    } ${isActive
                                                        ? "border-[#34A853]/30 bg-[#34A853]/15 text-white"
                                                        : "border-transparent text-[#B9DCC2]/70 hover:border-white/10 hover:bg-white/5 hover:text-white"
                                                    }`}
                                            >
                                                {isActive && (
                                                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#34A853]" />
                                                )}

                                                <Icon
                                                    size={18}
                                                    strokeWidth={1.8}
                                                    className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? "text-[#5BD07D]" : ""
                                                        }`}
                                                />

                                                <span
                                                    aria-hidden={collapsed}
                                                    className={collapsibleLabelClass(collapsed)}
                                                >
                                                    {item.title}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </div>

                            {/* New Analysis */}
                            <Link
                                href="/playstore"
                                onClick={() => setMobileOpen(false)}
                                title={collapsed ? "Start New Analysis" : undefined}
                                aria-label="Start New Analysis"
                                className={`flex h-11 shrink-0 items-center justify-center rounded-md bg-linear-to-r from-[#188038] to-[#34A853] text-sm font-semibold text-white shadow-md shadow-green-950/20 transition-all hover:brightness-110 ${collapsed ? "gap-0 px-0" : "gap-2.5 px-3"
                                    }`}
                            >
                                <Plus
                                    size={18}
                                    strokeWidth={2.5}
                                    className="shrink-0"
                                />

                                <span
                                    aria-hidden={collapsed}
                                    className={collapsibleLabelClass(collapsed)}
                                >
                                    Start New Analysis
                                </span>
                            </Link>

                            {/* Divider */}
                            <div className="shrink-0 border-t border-white/10" />

                            {/* Play Store History */}
                            <div className="flex min-h-0 flex-1 flex-col">
                                {/* History Header */}
                                <div className="mb-3 flex h-5 shrink-0 items-center justify-between gap-1">
                                    {collapsed ? (
                                        <div className="mx-auto h-px w-6 bg-white/15" />
                                    ) : (
                                        <>
                                            <p className="min-w-0 px-3 text-[11px] font-semibold uppercase leading-none tracking-widest whitespace-nowrap text-[#B9DCC2]">
                                                My analyses <span className="text-[8px] border-emerald-700 border p-1 rounded-full">{analyses.length}</span>
                                            </p>

                                            <div className="flex shrink-0 items-center gap-0.5">
                                                {/* Sort */}
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSortMenuOpen((prev) => !prev);
                                                            setSearchOpen(false);
                                                            setSearchQuery("");
                                                        }}
                                                        title={`Sort: ${activeSortLabel}`}
                                                        aria-label="Sort analyses"
                                                        aria-expanded={sortMenuOpen}
                                                        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${sortMenuOpen
                                                            ? "bg-white/10 text-white"
                                                            : "text-[#B9DCC2]/55 hover:bg-white/10 hover:text-white"
                                                            }`}
                                                    >
                                                        <ArrowUpDown size={14} />
                                                    </button>

                                                    <AnimatePresence>
                                                        {sortMenuOpen && (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: -5, scale: 0.97 }}
                                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                                exit={{ opacity: 0, y: -5, scale: 0.97 }}
                                                                transition={{ duration: 0.14 }}
                                                                className="absolute right-0 top-full z-[60] mt-2 w-44 overflow-hidden rounded-lg border border-[#31543B] bg-[#1B3524] p-1.5 shadow-xl"
                                                            >
                                                                <p className="px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#B9DCC2]/40">
                                                                    Sort by
                                                                </p>

                                                                {sortOptions.map((option) => (
                                                                    <button
                                                                        key={option.value}
                                                                        type="button"
                                                                        onClick={() => handleSortChange(option.value)}
                                                                        className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${sortBy === option.value
                                                                            ? "bg-[#34A853]/15 font-semibold text-[#6DE08C]"
                                                                            : "text-[#D5EBDD]/75 hover:bg-white/5 hover:text-white"
                                                                            }`}
                                                                    >
                                                                        {option.label}

                                                                        {sortBy === option.value && (
                                                                            <span className="h-1.5 w-1.5 rounded-full bg-[#5BD07D]" />
                                                                        )}
                                                                    </button>
                                                                ))}
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>

                                                {/* Search */}
                                                <button
                                                    type="button"
                                                    onClick={handleSearchToggle}
                                                    title={searchOpen ? "Close search" : "Search analyses"}
                                                    aria-label={searchOpen ? "Close search" : "Search analyses"}
                                                    className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${searchOpen
                                                        ? "bg-white/10 text-white"
                                                        : "text-[#B9DCC2]/55 hover:bg-white/10 hover:text-white"
                                                        }`}
                                                >
                                                    {searchOpen ? (
                                                        <X size={14} />
                                                    ) : (
                                                        <Search size={14} />
                                                    )}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Search Input */}
                                <AnimatePresence>
                                    {searchOpen && !collapsed && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.18 }}
                                            className="shrink-0 overflow-hidden"
                                        >
                                            <div className="mb-2 flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 focus-within:border-[#34A853]/50">
                                                <Search
                                                    size={13}
                                                    className="shrink-0 text-[#B9DCC2]/45"
                                                />

                                                <input
                                                    type="text"
                                                    value={searchQuery}
                                                    onChange={(event) =>
                                                        setSearchQuery(event.target.value)
                                                    }
                                                    placeholder="Search analyses..."
                                                    autoFocus
                                                    className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-[#B9DCC2]/35"
                                                />

                                                {searchQuery && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSearchQuery("")}
                                                        aria-label="Clear search"
                                                        className="shrink-0 text-[#B9DCC2]/45 hover:text-white"
                                                    >
                                                        <X size={13} />
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* History List */}
                                <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
                                    {isLoadingAnalyses ? (
                                        <div className="flex justify-center py-6">
                                            <Loader2
                                                size={16}
                                                className="animate-spin text-[#B9DCC2]/60"
                                            />
                                        </div>
                                    ) : isAnalysesError ? (
                                        !collapsed && (
                                            <p className="px-3 py-4 text-xs text-[#B9DCC2]/45">
                                                Couldn't load analyses.
                                            </p>
                                        )
                                    ) : filteredAnalyses.length === 0 ? (
                                        !collapsed && (
                                            <div className="flex flex-col items-center px-3 py-7 text-center">
                                                {searchQuery.trim() ? (
                                                    <>
                                                        <Search
                                                            size={19}
                                                            className="mb-2 text-[#B9DCC2]/30"
                                                        />
                                                        <p className="text-xs font-medium text-[#B9DCC2]/55">
                                                            No matching analyses
                                                        </p>
                                                        <p className="mt-1 text-[10px] text-[#B9DCC2]/35">
                                                            Try a different search.
                                                        </p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock3
                                                            size={20}
                                                            className="mb-2 text-[#B9DCC2]/30"
                                                        />
                                                        <p className="text-xs font-medium text-[#B9DCC2]/55">
                                                            No analyses yet
                                                        </p>
                                                        <p className="mt-1 text-[10px] text-[#B9DCC2]/35">
                                                            Your recent analyses will appear here.
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                        )
                                    ) : (
                                        <div className="flex flex-col gap-1">
                                            {filteredAnalyses.map((item) => {
                                                const status =
                                                    item.status?.toLowerCase();

                                                const queryId = item.id;
                                                const title = getAnalysisTitle(item);

                                                const isActive =
                                                    pathname.includes(
                                                        `/analysis/${queryId}`
                                                    );

                                                return (
                                                    <button
                                                        key={queryId}
                                                        type="button"
                                                        onClick={() =>
                                                            handleOpenAnalysis(item)
                                                        }
                                                        title={collapsed ? title : undefined}
                                                        aria-label={`Open ${title}`}
                                                        className={`group flex w-full min-w-0 items-center overflow-hidden rounded-lg text-left transition-colors ${collapsed
                                                            ? "mx-auto h-11 w-11 justify-center px-0"
                                                            : "min-h-11 gap-2.5 px-3 py-2"
                                                            } ${isActive
                                                                ? "bg-[#34A853]/15 text-white"
                                                                : "text-[#B9DCC2]/65 hover:bg-white/5 hover:text-white"
                                                            }`}
                                                    >
                                                        <span
                                                            className={`h-2 w-2 shrink-0 rounded-full ${getStatusColor(status)}`}
                                                        />

                                                        {!collapsed && (
                                                            <>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-xs font-medium">
                                                                        {title}
                                                                    </p>

                                                                    <p className="mt-0.5 text-[10px] capitalize text-[#B9DCC2]/40">
                                                                        {status || "Unknown"}
                                                                    </p>
                                                                </div>

                                                                <ChevronRight
                                                                    size={13}
                                                                    className={`shrink-0 transition-all ${isActive
                                                                        ? "text-[#5BD07D]"
                                                                        : "text-white/20 opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100"
                                                                        }`}
                                                                />
                                                            </>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Section */}
                {!loading && (
                    <div className="relative z-20 shrink-0 px-3 pt-2 pb-3">
                        {/* Credits */}
                        {user && (
                            <div className="mb-2 overflow-hidden">
                                <WorkspaceCreditCard
                                    collapsed={collapsed}
                                    onTopUp={() => {
                                        onTopUp?.();
                                        setShowCreditPurchaseModal(true);
                                    }}
                                />
                            </div>
                        )}

                        {/* User Dropup */}
                        {user && (
                            <div className="relative">
                                <AnimatePresence>
                                    {userMenuOpen && (
                                        <motion.div
                                            initial={{
                                                opacity: 0,
                                                y: 8,
                                                scale: 0.97,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                y: 0,
                                                scale: 1,
                                            }}
                                            exit={{
                                                opacity: 0,
                                                y: 8,
                                                scale: 0.97,
                                            }}
                                            transition={{ duration: 0.18 }}
                                            className={`absolute z-50 ${collapsed
                                                ? "bottom-0 left-full ml-3 w-56 origin-bottom-left"
                                                : "bottom-full left-0 right-0 mb-2 origin-bottom"
                                                } overflow-hidden rounded-lg bg-gradient-to-br from-[#24432D] via-[#1B3524] to-[#142B1B] p-1.5 shadow-[0_0_0_1px_rgba(52,168,83,0.22),0_0_18px_2px_rgba(0,0,0,0.4),0_0_30px_5px_rgba(52,168,83,0.12)]`}
                                        >
                                            <Link
                                                href="/account"
                                                onClick={() => {
                                                    setUserMenuOpen(false);
                                                    setMobileOpen(false);
                                                }}
                                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#E5F5E9] transition-colors hover:bg-white/10 hover:text-white"
                                            >
                                                <Settings size={17} />
                                                <span>My Account</span>
                                            </Link>

                                            <Link
                                                href="/support"
                                                onClick={() => {
                                                    setUserMenuOpen(false);
                                                    setMobileOpen(false);
                                                }}
                                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#E5F5E9] transition-colors hover:bg-white/10 hover:text-white"
                                            >
                                                <Headset size={17} />
                                                <span>Support</span>
                                            </Link>

                                            <div className="my-1 border-t border-white/10" />

                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                disabled={isLoggingOut}
                                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isLoggingOut ? (
                                                    <Loader2
                                                        size={17}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <LogOut size={17} />
                                                )}

                                                <span>
                                                    {isLoggingOut
                                                        ? "Logging out..."
                                                        : "Logout"}
                                                </span>
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* User Menu Trigger */}
                                <button
                                    type="button"
                                    onClick={() =>
                                        setUserMenuOpen((prev) => !prev)
                                    }
                                    title={collapsed ? userName : undefined}
                                    aria-expanded={userMenuOpen}
                                    className="flex w-full items-center gap-3 overflow-hidden rounded-lg px-1.5 py-2.5 text-left transition-colors hover:bg-white/10"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#34A853]/40 bg-gradient-to-br from-[#188038] to-[#34A853] text-sm font-bold text-white">
                                        {userPhoto ? (
                                            <img
                                                src={userPhoto}
                                                alt={userName}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            userInitial || (
                                                <UserRound size={18} />
                                            )
                                        )}
                                    </div>

                                    <div
                                        aria-hidden={collapsed}
                                        className={`min-w-0 flex-1 ${labelClass(collapsed)}`}
                                    >
                                        <p className="truncate text-sm font-semibold text-white">
                                            {userName}
                                        </p>

                                        <p className="truncate text-[11px] text-[#B9DCC2]/70">
                                            {userEmail}
                                        </p>
                                    </div>

                                    <motion.span
                                        animate={{
                                            rotate: userMenuOpen ? 180 : 0,
                                        }}
                                        transition={{ duration: 0.2 }}
                                        className={`shrink-0 transition-opacity duration-200 ${collapsed
                                            ? "opacity-0"
                                            : "opacity-100 delay-100"
                                            }`}
                                    >
                                        <ChevronUp
                                            size={17}
                                            className="text-[#B9DCC2]"
                                        />
                                    </motion.span>
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Credit Purchase Modal */}
                <CreditPurchaseModal
                    isOpen={showCreditPurchaseModal}
                    onClose={() => setShowCreditPurchaseModal(false)}
                    user={user}
                    redirectAfterPurchase={false}
                />
            </motion.aside>
        </>
    );
}