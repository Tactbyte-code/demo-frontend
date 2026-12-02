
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
    Smartphone,
    Plus,
    Search,
    XCircle,
    ArrowUpDown,
    MessageSquareText,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import WorkspaceCreditCard from "@/components/shared/WorkspaceCreditCard";
import { useCreditStore } from "@/store/useCreditStore";
import CreditPurchaseModal from "@/components/credits/CreditPurchaseModal";
import { useGetQueries as useGetValidateQueries } from "@/features/validate/hooks/useGetQueries";

/**
 * Layout notes (collapsed rail = 72px, expanded = 280px):
 * - Every row uses CONSTANT padding in both states, so icons never move.
 * - Labels are always mounted and only fade (opacity). The overflow-hidden
 *   parents clip them while the sidebar width animates.
 */
const labelClass = (collapsed) =>
    `overflow-hidden whitespace-nowrap transition-opacity duration-200 ${collapsed ? "opacity-0 pointer-events-none" : "opacity-100 delay-100"
    }`;

// Collapses the label's width too (not just its opacity),
// so it cannot push the icon off-centre when the sidebar is collapsed.
const collapsibleLabelClass = (collapsed) =>
    `overflow-hidden whitespace-nowrap transition-all duration-200 ${collapsed
        ? "max-w-0 opacity-0 pointer-events-none"
        : "max-w-[200px] opacity-100 delay-100"
    }`;

const otherWorkspaces = [
    {
        title: "Reddit Analysis",
        href: "/reddit",
        icon: MessageCircle,
    },
    {
        title: "Play Store Analysis",
        href: "/playstore",
        icon: Smartphone,
    },
];

const sortOptions = [
    { value: "name-asc", label: "Name (A-Z)" },
    { value: "name-desc", label: "Name (Z-A)" },
    { value: "recent", label: "Most recent" },
    { value: "oldest", label: "Oldest first" },
];

const getStatusLabel = (status) => {
    if (!status) return "Processing";

    return status
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
};

export default function ValidateWorkspaceSidebar({
    collapsed,
    onToggle,
    onTopUp,
}) {
    const pathname = usePathname();
    const router = useRouter();

    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);
    const clearAuth = useAuthStore((state) => state.clearAuth);

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showCreditPurchaseModal, setShowCreditPurchaseModal] = useState(false);

    const [searchOpen, setSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("recent");
    const [sortMenuOpen, setSortMenuOpen] = useState(false);

    const userId = user?.id ?? null;

    // Validate Idea history
    const {
        data: validateQueriesResponse,
        isLoading: isLoadingValidateQueries,
    } = useGetValidateQueries(userId, 1, 10, {
        enabled: !!userId,
    });

    const validateQueries = Array.isArray(validateQueriesResponse?.items)
        ? validateQueriesResponse.items
        : [];

    // Search and sort Validate Idea history
    const filteredQueries = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        const filtered = validateQueries.filter((query) =>
            (query.idea || "").toLowerCase().includes(normalizedSearch)
        );

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case "name-asc":
                    return (a.idea || "").localeCompare(b.idea || "");

                case "name-desc":
                    return (b.idea || "").localeCompare(a.idea || "");

                case "oldest":
                    return (
                        new Date(a.created_at || 0).getTime() -
                        new Date(b.created_at || 0).getTime()
                    );

                case "recent":
                default:
                    return (
                        new Date(b.created_at || 0).getTime() -
                        new Date(a.created_at || 0).getTime()
                    );
            }
        });
    }, [validateQueries, searchTerm, sortBy]);

    const activeSortLabel =
        sortOptions.find((option) => option.value === sortBy)?.label || "Most recent";

    const handleSortChange = (value) => {
        setSortBy(value);
        setSortMenuOpen(false);
    };

    const handleSearchToggle = () => {
        setSearchOpen((previous) => !previous);
        setSearchTerm("");
        setSortMenuOpen(false);
    };

    // Handle Validate Idea history navigation
    const handleValidateHistoryClick = (query) => {
        setMobileOpen(false);

        if (query.status === "COMPLETED") {
            router.push(`/validate-idea/${query.id}/report`);
        } else {
            router.push(`/validate-idea/${query.id}`);
        }
    };

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await signOut(auth);
            clearAuth();
            useCreditStore.getState().resetCredits();

            setUserMenuOpen(false);
            setMobileOpen(false);

            router.replace("/validate-idea");
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    const userName = user?.display_name || user?.full_name || "My Account";
    const userEmail = user?.email || "";
    const userPhoto = user?.photo_url || null;
    const userInitial = userName.charAt(0).toUpperCase();

    return (
        <>
            {/* Mobile Header */}
            <div className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-purple-100 bg-white px-4 lg:hidden">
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

                    <span className="whitespace-nowrap bg-linear-to-r from-[#7138D5] via-[#C12AAE] to-[#FF4D83] bg-clip-text text-xl font-bold tracking-tight text-transparent">
                        ProblemPulse
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="rounded-lg p-2 text-[#281344] hover:bg-purple-50"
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
                animate={{
                    width: collapsed ? 72 : 280,
                }}
                transition={{
                    width: {
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                    },
                }}
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex flex-col
                    overflow-visible
                    bg-[#281344]
                    w-[280px] max-lg:!w-[280px]
                    ${mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                    }
                `}
                style={{
                    width: collapsed ? 72 : 280,
                }}
            >
                {/* Brand */}
                <div className="relative flex h-[73px] shrink-0 items-center px-3">
                    <Link
                        href="/validate-idea"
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
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="
                            absolute top-1/2 -right-3 z-50
                            hidden h-6 w-6 -translate-y-1/2
                            items-center justify-center
                            rounded-full
                            border border-purple-300/30
                            bg-[#493064] text-purple-100
                            shadow-md
                            transition-colors hover:bg-[#7138D5]
                            lg:flex
                        "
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
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-3">
                    {loading ? (
                        <div className="flex justify-center px-2 py-3 text-purple-200">
                            <Loader2 size={18} className="animate-spin" />
                        </div>
                    ) : (
                        <div className="flex min-h-0 flex-1 flex-col gap-3">
                            {/* Other Workspaces */}
                            <div className="shrink-0">
                                <div className="mb-2 flex h-4 items-center">
                                    {collapsed ? (
                                        <div className="mx-auto h-px w-6 bg-white/15" />
                                    ) : (
                                        <p className="whitespace-nowrap px-3 text-[11px] font-semibold uppercase leading-none tracking-[0.15em] text-purple-100">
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
                                                        ? "border-purple-400/30 bg-purple-500/15 text-white"
                                                        : "border-transparent text-purple-200/70 hover:border-white/10 hover:bg-white/5 hover:text-white"
                                                    }`}
                                            >
                                                {isActive && (
                                                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#A855F7]" />
                                                )}

                                                <Icon
                                                    size={18}
                                                    strokeWidth={1.8}
                                                    className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? "text-purple-300" : ""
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
                                href="/validate-idea"
                                onClick={() => setMobileOpen(false)}
                                title={collapsed ? "Start New Analysis" : undefined}
                                aria-label="Start New Analysis"
                                className={`flex h-11 shrink-0 items-center justify-center rounded-md bg-linear-to-r from-[#7138D5] to-[#9326D5] text-sm font-semibold text-white shadow-lg shadow-purple-950/20 transition-all duration-200 hover:brightness-110 ${collapsed ? "gap-0 px-0" : "gap-2.5 px-3"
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
                                            className="mx-auto flex h-8 w-8 items-center justify-center text-purple-100/65"
                                            title={`My Analyses (${validateQueries.length})`}
                                        >
                                            <MessageSquareText size={18} />
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex min-w-0 items-center gap-2 px-2">
                                                <p className="truncate text-[11px] font-semibold uppercase leading-none tracking-widest text-purple-100">
                                                    My Analyses
                                                </p>

                                                <span className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-white/10 px-1.5 text-[10px] font-semibold tabular-nums text-purple-100/75">
                                                    {validateQueries.length}
                                                </span>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-0.5">
                                                {/* Sort Dropdown */}
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSortMenuOpen((previous) => !previous);
                                                            setSearchOpen(false);
                                                            setSearchTerm("");
                                                        }}
                                                        title={`Sort: ${activeSortLabel}`}
                                                        aria-label="Sort analyses"
                                                        aria-expanded={sortMenuOpen}
                                                        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${sortMenuOpen
                                                            ? "bg-white/10 text-white"
                                                            : "text-purple-100/55 hover:bg-white/10 hover:text-white"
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
                                                                className="absolute right-0 top-full z-[60] mt-2 w-44 overflow-hidden rounded-lg border border-[#49345F] bg-[#352344] p-1.5 shadow-xl"
                                                            >
                                                                <p className="px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-purple-100/40">
                                                                    Sort by
                                                                </p>

                                                                {sortOptions.map((option) => (
                                                                    <button
                                                                        key={option.value}
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleSortChange(option.value)
                                                                        }
                                                                        className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${sortBy === option.value
                                                                            ? "bg-purple-500/15 font-semibold text-purple-300"
                                                                            : "text-purple-50/75 hover:bg-white/5 hover:text-white"
                                                                            }`}
                                                                    >
                                                                        {option.label}

                                                                        {sortBy === option.value && (
                                                                            <span className="h-1.5 w-1.5 rounded-full bg-purple-300" />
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
                                                    aria-expanded={searchOpen}
                                                    className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${searchOpen
                                                        ? "bg-purple-500/20 text-purple-300"
                                                        : "text-purple-100/55 hover:bg-white/10 hover:text-white"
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
                                <AnimatePresence initial={false}>
                                    {searchOpen && !collapsed && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.18 }}
                                            className="shrink-0 overflow-hidden"
                                        >
                                            <div className="relative mb-3">
                                                <Search
                                                    size={14}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-300/50"
                                                />

                                                <input
                                                    type="text"
                                                    value={searchTerm}
                                                    onChange={(event) => setSearchTerm(event.target.value)}
                                                    placeholder="Search analyses..."
                                                    autoFocus
                                                    className="h-9 w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-9 text-xs text-white outline-none placeholder:text-purple-300/40 focus:border-purple-400/50 focus:bg-white/[0.07]"
                                                />

                                                {searchTerm && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSearchTerm("")}
                                                        title="Clear search"
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300/50 transition-colors hover:text-white"
                                                    >
                                                        <XCircle size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Query List - Only this section scrolls */}
                                <div className="min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden overscroll-contain">
                                    {isLoadingValidateQueries ? (
                                        <div className="flex justify-center py-5 text-purple-300/60">
                                            <Loader2 size={17} className="animate-spin" />
                                        </div>
                                    ) : filteredQueries.length === 0 ? (
                                        <p className="px-3 py-5 text-center text-xs leading-5 text-purple-300/50">
                                            {searchTerm
                                                ? "No matching analyses found"
                                                : "No analyses yet"}
                                        </p>
                                    ) : (
                                        filteredQueries.map((query) => {
                                            const isCompleted = query.status === "COMPLETED";
                                            const isFailed = query.status === "FAILED";

                                            const isActive =
                                                pathname === `/validate-idea/${query.id}` ||
                                                pathname.startsWith(`/validate-idea/${query.id}/`);

                                            return (
                                                <button
                                                    key={query.id}
                                                    type="button"
                                                    onClick={() => handleValidateHistoryClick(query)}
                                                    title={collapsed ? query.idea : undefined}
                                                    aria-label={query.idea || "Open analysis"}
                                                    className={`group flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg border text-left transition-colors duration-200 ${collapsed
                                                        ? "mx-auto h-11 w-11 justify-center px-0"
                                                        : "min-h-[46px] px-3 py-2"
                                                        } ${isActive
                                                            ? "border-purple-400/30 bg-purple-500/15"
                                                            : "border-transparent hover:border-white/10 hover:bg-white/5"
                                                        }`}
                                                >
                                                    {/* Status Indicator */}
                                                    <span
                                                        className={`h-2 w-2 shrink-0 rounded-full ${isCompleted
                                                            ? "bg-emerald-400"
                                                            : isFailed
                                                                ? "bg-red-400"
                                                                : "bg-amber-400"
                                                            }`}
                                                    />

                                                    {!collapsed && (
                                                        <div className="min-w-0 flex-1">
                                                            <p
                                                                className={`truncate text-xs font-medium ${isActive
                                                                    ? "text-white"
                                                                    : "text-purple-100/80"
                                                                    }`}
                                                            >
                                                                {query.idea || "Untitled analysis"}
                                                            </p>

                                                            <p className="mt-1 text-[10px] text-purple-300/45">
                                                                {getStatusLabel(query.status)}
                                                            </p>
                                                        </div>
                                                    )}
                                                </button>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Section */}
                {!loading && (
                    <div className="relative z-20 shrink-0 px-3 pb-3 pt-1">
                        {/* Credits */}
                        {user && (
                            <div className="mb-3 overflow-hidden">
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
                                            className={`
                                                absolute z-50
                                                ${collapsed
                                                    ? "bottom-0 left-full ml-3 w-56 origin-bottom-left"
                                                    : "bottom-full left-0 right-0 mb-2 origin-bottom"
                                                }
                                                overflow-hidden
                                                rounded-lg
                                                bg-linear-to-br from-[#49204F] via-[#3D1D50] to-[#30204F]
                                                p-1.5
                                                shadow-[0_0_0_1px_rgba(232,121,249,0.18),0_0_18px_2px_rgba(0,0,0,0.4),0_0_30px_5px_rgba(168,85,247,0.12)]
                                            `}
                                        >
                                            <Link
                                                href="#"
                                                onClick={() => {
                                                    setUserMenuOpen(false);
                                                    setMobileOpen(false);
                                                }}
                                                className="
                                                    flex items-center gap-3
                                                    rounded-lg px-3 py-2.5
                                                    text-sm font-medium text-purple-50
                                                    transition-colors
                                                    hover:bg-white/10 hover:text-white
                                                "
                                            >
                                                <Settings size={17} />
                                                <span>My Account</span>
                                            </Link>

                                            <Link
                                                href="#"
                                                onClick={() => {
                                                    setUserMenuOpen(false);
                                                    setMobileOpen(false);
                                                }}
                                                className="
                                                    flex items-center gap-3
                                                    rounded-lg px-3 py-2.5
                                                    text-sm font-medium text-purple-50
                                                    transition-colors
                                                    hover:bg-white/10 hover:text-white
                                                "
                                            >
                                                <Headset size={17} />
                                                <span>Support</span>
                                            </Link>

                                            <div className="my-1 border-t border-white/10" />

                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                disabled={isLoggingOut}
                                                className="
                                                    flex w-full items-center gap-3
                                                    rounded-lg px-3 py-2.5
                                                    text-sm font-medium text-red-300
                                                    transition-colors
                                                    hover:bg-red-500/10 hover:text-red-200
                                                    disabled:cursor-not-allowed disabled:opacity-50
                                                "
                                            >
                                                {isLoggingOut ? (
                                                    <Loader2 size={17} className="animate-spin" />
                                                ) : (
                                                    <LogOut size={17} />
                                                )}

                                                <span>
                                                    {isLoggingOut ? "Logging out..." : "Logout"}
                                                </span>
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* User Menu Trigger */}
                                <button
                                    type="button"
                                    onClick={() => setUserMenuOpen((previous) => !previous)}
                                    title={collapsed ? userName : undefined}
                                    aria-expanded={userMenuOpen}
                                    className="
                                        flex w-full items-center gap-3
                                        overflow-hidden
                                        rounded-lg px-1.5 py-3
                                        text-left
                                        transition-colors
                                        hover:bg-white/10
                                    "
                                >
                                    {/* Avatar */}
                                    <div className="
                                        flex h-9 w-9 shrink-0 items-center justify-center
                                        overflow-hidden rounded-full
                                        border border-purple-300/30
                                        bg-linear-to-br from-[#8B5CF6] to-[#C026D3]
                                        text-sm font-bold text-white
                                    ">
                                        {userPhoto ? (
                                            <img
                                                src={userPhoto}
                                                alt={userName}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            userInitial || <UserRound size={18} />
                                        )}
                                    </div>

                                    {/* User Details */}
                                    <div
                                        aria-hidden={collapsed}
                                        className={`min-w-0 flex-1 ${labelClass(collapsed)}`}
                                    >
                                        <p className="truncate text-sm font-semibold text-white">
                                            {userName}
                                        </p>

                                        <p className="truncate text-[11px] text-purple-200/60">
                                            {userEmail}
                                        </p>
                                    </div>

                                    <motion.span
                                        animate={{
                                            rotate: userMenuOpen ? 180 : 0,
                                        }}
                                        transition={{ duration: 0.2 }}
                                        className={`shrink-0 transition-opacity duration-200 ${collapsed ? "opacity-0" : "opacity-100 delay-100"
                                            }`}
                                    >
                                        <ChevronUp
                                            size={17}
                                            className="text-purple-300"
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