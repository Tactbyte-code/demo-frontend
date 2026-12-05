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
    Smartphone,
    Lightbulb,
    Plus,
    Search,
    ArrowUpDown,
    MessageSquareText,
    XCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import WorkspaceCreditCard from "@/components/shared/WorkspaceCreditCard";
import { useCreditStore } from "@/store/useCreditStore";
import CreditPurchaseModal from "@/components/credits/CreditPurchaseModal";
import { useGetQueries } from "@/features/reddit/hooks/useGetQueries";
import { useQueryClient } from "@tanstack/react-query";
import { notificationKeys } from "@/features/notifications/hooks/notifications.keys";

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
        title: "Play Store Analysis",
        href: "/playstore",
        icon: Smartphone,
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

export default function RedditWorkspaceSidebar({
    collapsed,
    onToggle,
    onTopUp,
}) {
    const pathname = usePathname();
    const router = useRouter();

    const user = useAuthStore((state) => state.user);

    const queryClient = useQueryClient();

    const loading = useAuthStore((state) => state.loading);
    const clearAuth = useAuthStore((state) => state.clearAuth);

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showCreditPurchaseModal, setShowCreditPurchaseModal] =
        useState(false);

    const [searchOpen, setSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState("recent");
    const [sortMenuOpen, setSortMenuOpen] = useState(false);

    const userId = user?.id;

    const {
        data: queriesData,
        isLoading: isQueriesLoading,
    } = useGetQueries(userId, {
        enabled: !!userId,
    });

    const queries = useMemo(() => {
        if (Array.isArray(queriesData)) {
            return queriesData;
        }

        if (Array.isArray(queriesData?.data)) {
            return queriesData.data;
        }

        if (Array.isArray(queriesData?.queries)) {
            return queriesData.queries;
        }

        return [];
    }, [queriesData]);

    const activeQueryId = pathname.match(
        /^\/reddit\/([^/]+)/
    )?.[1];

    const filteredQueries = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        const filtered = queries.filter((item) =>
            item.query?.toLowerCase().includes(normalizedSearch)
        );

        return [...filtered].sort((a, b) => {
            const dateA = new Date(a.created_at).getTime() || 0;
            const dateB = new Date(b.created_at).getTime() || 0;

            switch (sortOrder) {
                case "name-asc":
                    return (a.query || "").localeCompare(b.query || "");

                case "name-desc":
                    return (b.query || "").localeCompare(a.query || "");

                case "oldest":
                    return dateA - dateB;

                case "recent":
                default:
                    return dateB - dateA;
            }
        });
    }, [queries, searchTerm, sortOrder]);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await signOut(auth);

            clearAuth();
            useCreditStore.getState().resetCredits();

            setUserMenuOpen(false);
            setMobileOpen(false);

            router.replace("/reddit");
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    const userName =
        user?.display_name ||
        user?.full_name ||
        "My Account";

    const userEmail = user?.email || "";
    const userPhoto = user?.photo_url || null;
    const userInitial = userName.charAt(0).toUpperCase();

    const formatQueryDate = (value) => {
        if (!value) return "";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
        });
    };

    const handleSortChange = (value) => {
        setSortOrder(value);
        setSortMenuOpen(false);
    };

    const handleSearchToggle = () => {
        setSearchOpen((previous) => {
            if (previous) {
                setSearchTerm("");
            }

            return !previous;
        });

        setSortMenuOpen(false);
    };

    const handlePurchaseSuccess = async () => {
        await useCreditStore.getState().getCredits(true);

        await queryClient.invalidateQueries({
            queryKey: notificationKeys.all,
        });
    };

    const activeSortLabel =
        sortOptions.find((option) => option.value === sortOrder)?.label ||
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
                className={`fixed inset-y-0 left-0 z-50 flex w-70 flex-col overflow-visible bg-[#291714] max-lg:!w-[280px] ${mobileOpen
                    ? "translate-x-0"
                    : "-translate-x-full lg:translate-x-0"
                    }`}
                style={{ width: collapsed ? 72 : 280 }}
            >
                {/* Brand */}
                <div className="relative flex h-[73px] shrink-0 items-center px-3">
                    <Link
                        href="/reddit"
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
                        className="absolute top-1/2 -right-3 z-50 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#FF8A50]/30 bg-[#3A2822] text-orange-100 shadow-md transition-colors hover:bg-[#FF4500] lg:flex"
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
                        <div className="flex justify-center px-2 py-3 text-orange-100/70">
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
                                        <p className="px-3 text-[11px] font-semibold uppercase leading-none tracking-widest whitespace-nowrap text-orange-100">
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
                                                        ? "border-[#FF4500]/30 bg-[#FF4500]/15 text-white"
                                                        : "border-transparent text-orange-100/55 hover:border-white/10 hover:bg-white/5 hover:text-white"
                                                    }`}
                                            >
                                                {isActive && (
                                                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#FF6A33]" />
                                                )}

                                                <Icon
                                                    size={18}
                                                    strokeWidth={1.8}
                                                    className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? "text-[#FF8A50]" : ""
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
                                href="/reddit"
                                onClick={() => setMobileOpen(false)}
                                title={collapsed ? "Start New Analysis" : undefined}
                                aria-label="Start New Analysis"
                                className={`flex h-11 shrink-0 items-center justify-center rounded-md bg-linear-to-r from-[#B8320A] to-[#D13A0B] text-sm font-semibold text-white shadow-md shadow-orange-950/20 transition-all hover:brightness-110 ${collapsed ? "gap-0 px-0" : "gap-2.5 px-3"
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

                            {/* My Analyses */}
                            <div className="flex min-h-0 flex-1 flex-col">
                                {/* Section Header */}
                                <div className="mb-2 flex h-8 shrink-0 items-center justify-between gap-1">
                                    {collapsed ? (
                                        <div
                                            className="mx-auto flex h-8 w-8 items-center justify-center text-orange-100/65"
                                            title={`My Analyses (${queries.length})`}
                                        >
                                            <MessageSquareText size={18} />
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex min-w-0 items-center gap-2 px-2">
                                                <p className="truncate text-[11px] font-semibold uppercase leading-none tracking-widest text-orange-100">
                                                    My Analyses
                                                </p>

                                                <span className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-white/10 px-1.5 text-[10px] font-semibold tabular-nums text-orange-100/75">
                                                    {queries.length}
                                                </span>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-0.5">
                                                {/* Sort Dropdown */}
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSortMenuOpen((prev) => !prev);
                                                            setSearchOpen(false);
                                                            setSearchTerm("");
                                                        }}
                                                        title={`Sort: ${activeSortLabel}`}
                                                        aria-label="Sort analyses"
                                                        aria-expanded={sortMenuOpen}
                                                        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${sortMenuOpen
                                                            ? "bg-white/10 text-white"
                                                            : "text-orange-100/55 hover:bg-white/10 hover:text-white"
                                                            }`}
                                                    >
                                                        <ArrowUpDown size={14} />
                                                    </button>

                                                    <AnimatePresence>
                                                        {sortMenuOpen && (
                                                            <motion.div
                                                                initial={{
                                                                    opacity: 0,
                                                                    y: -5,
                                                                    scale: 0.97,
                                                                }}
                                                                animate={{
                                                                    opacity: 1,
                                                                    y: 0,
                                                                    scale: 1,
                                                                }}
                                                                exit={{
                                                                    opacity: 0,
                                                                    y: -5,
                                                                    scale: 0.97,
                                                                }}
                                                                transition={{ duration: 0.14 }}
                                                                className="absolute right-0 top-full z-[60] mt-2 w-44 overflow-hidden rounded-lg border border-[#593329] bg-[#35221D] p-1.5 shadow-xl"
                                                            >
                                                                <p className="px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-orange-100/40">
                                                                    Sort by
                                                                </p>

                                                                {sortOptions.map((option) => (
                                                                    <button
                                                                        key={option.value}
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleSortChange(option.value)
                                                                        }
                                                                        className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${sortOrder === option.value
                                                                            ? "bg-[#FF4500]/15 font-semibold text-[#FF8A50]"
                                                                            : "text-orange-50/75 hover:bg-white/5 hover:text-white"
                                                                            }`}
                                                                    >
                                                                        {option.label}

                                                                        {sortOrder === option.value && (
                                                                            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8A50]" />
                                                                        )}
                                                                    </button>
                                                                ))}
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>

                                                {/* Search Toggle */}
                                                <button
                                                    type="button"
                                                    onClick={handleSearchToggle}
                                                    title={searchOpen ? "Close search" : "Search analyses"}
                                                    aria-label={searchOpen ? "Close search" : "Search analyses"}
                                                    className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${searchOpen
                                                        ? "bg-[#FF4500]/20 text-[#FF8A50]"
                                                        : "text-orange-100/55 hover:bg-white/10 hover:text-white"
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
                                            <div className="mb-2 flex h-9 items-center gap-2 rounded-md border border-white/10 bg-white/5 px-2.5 focus-within:border-[#FF4500]/50">
                                                <Search
                                                    size={14}
                                                    className="shrink-0 text-orange-100/40"
                                                />

                                                <input
                                                    type="text"
                                                    value={searchTerm}
                                                    onChange={(event) => setSearchTerm(event.target.value)}
                                                    placeholder="Search analyses..."
                                                    autoFocus
                                                    className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-orange-100/35"
                                                />

                                                {searchTerm && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSearchTerm("")}
                                                        aria-label="Clear search"
                                                        className="shrink-0 text-orange-100/45 hover:text-white"
                                                    >
                                                        <XCircle size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Query History */}
                                <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden">
                                    {isQueriesLoading ? (
                                        <div className="flex justify-center py-5">
                                            <Loader2
                                                size={17}
                                                className="animate-spin text-orange-100/50"
                                            />
                                        </div>
                                    ) : !user ? (
                                        !collapsed && (
                                            <p className="px-3 py-4 text-center text-xs leading-relaxed text-orange-100/40">
                                                Sign in to view your analyses.
                                            </p>
                                        )
                                    ) : filteredQueries.length === 0 ? (
                                        !collapsed && (
                                            <p className="px-3 py-4 text-center text-xs leading-relaxed text-orange-100/40">
                                                {searchTerm.trim()
                                                    ? "No matching analyses found."
                                                    : "Your analyses will appear here."}
                                            </p>
                                        )
                                    ) : (
                                        filteredQueries.map((item) => {
                                            const isActive = activeQueryId === item.id;

                                            return (
                                                <Link
                                                    key={item.id}
                                                    href={`/reddit/${item.id}/report`}
                                                    onClick={() => setMobileOpen(false)}
                                                    title={collapsed ? item.query : undefined}
                                                    aria-label={item.query}
                                                    className={`group relative flex shrink-0 items-center overflow-hidden rounded-md border text-left transition-colors duration-200 ${collapsed
                                                        ? "mx-auto h-10 w-10 justify-center px-0"
                                                        : "w-full gap-2.5 px-3 py-1.5"
                                                        } ${isActive
                                                            ? "border-[#FF4500]/25 bg-[#FF4500]/10 text-white"
                                                            : "border-transparent text-orange-100/65 hover:border-white/10 hover:bg-white/5 hover:text-white"
                                                        }`}
                                                >
                                                    {isActive && (
                                                        <span className="absolute left-0 top-1/2 h-5 w-0.75 -translate-y-1/2 rounded-r-full bg-[#FF6A33]" />
                                                    )}

                                                    <MessageSquareText
                                                        size={15}
                                                        strokeWidth={1.8}
                                                        className={`shrink-0 ${isActive
                                                            ? "text-[#FF8A50]"
                                                            : "text-orange-100/40 group-hover:text-orange-100/75"
                                                            }`}
                                                    />

                                                    {!collapsed && (
                                                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                                            <span className="truncate text-xs font-medium leading-5">
                                                                {item.query}
                                                            </span>

                                                            <span className="text-[10px] leading-4 text-orange-100/35">
                                                                {formatQueryDate(item.created_at)}
                                                            </span>
                                                        </div>
                                                    )}
                                                </Link>
                                            );
                                        })
                                    )}
                                </nav>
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
                                                } overflow-hidden rounded-lg bg-gradient-to-br from-[#49251B] via-[#35221D] to-[#251D1A] p-1.5 shadow-[0_0_0_1px_rgba(255,100,55,0.22),0_0_18px_2px_rgba(0,0,0,0.4),0_0_30px_5px_rgba(255,69,0,0.16)]`}
                                        >
                                            <Link
                                                href="/account"
                                                onClick={() => {
                                                    setUserMenuOpen(false);
                                                    setMobileOpen(false);
                                                }}
                                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-orange-50 transition-colors hover:bg-white/10 hover:text-white"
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
                                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-orange-50 transition-colors hover:bg-white/10 hover:text-white"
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
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#FF8A50]/30 bg-gradient-to-br from-[#B8320A] to-[#FF6A33] text-sm font-bold text-white">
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

                                        <p className="truncate text-[11px] text-orange-100/55">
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
                                            className="text-orange-200"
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
                    onPurchaseSuccess={handlePurchaseSuccess}
                />
            </motion.aside>
        </>
    );
}