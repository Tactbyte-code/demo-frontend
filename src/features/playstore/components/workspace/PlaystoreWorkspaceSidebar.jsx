"use client";

import { useState } from "react";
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
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { workspaceMenu } from "@/utils/playstore/workspaceMenu";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import WorkspaceCreditCard from "@/components/shared/WorkspaceCreditCard";
import { useCreditStore } from "@/store/useCreditStore";
import CreditPurchaseModal from "@/components/credits/CreditPurchaseModal";

const labelClass = (collapsed) =>
    `overflow-hidden whitespace-nowrap transition-opacity duration-200 ${collapsed
        ? "opacity-0 pointer-events-none"
        : "opacity-100 delay-100"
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
        title: "Validate Idea",
        href: "/validate-idea",
        icon: Lightbulb,
    },
];

function GooglePlayIcon({ className = "h-7 w-7" }) {
    return (
        <svg
            viewBox="0 0 48 48"
            fill="none"
            className={className}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7.2 5.2C6.4 6 6 7.2 6 8.8V39.2C6 40.8 6.4 42 7.2 42.8L26 24L7.2 5.2Z"
                fill="#4285F4"
            />
            <path
                d="M32.2 17.8L10.2 4.9C9.1 4.2 8 4.1 7.2 5.2L26 24L32.2 17.8Z"
                fill="#34A853"
            />
            <path
                d="M26 24L32.2 30.2L40.2 25.5C42.6 24.1 42.6 23.9 40.2 22.5L32.2 17.8L26 24Z"
                fill="#FBBC04"
            />
            <path
                d="M7.2 42.8C8 43.9 9.1 43.8 10.2 43.1L32.2 30.2L26 24L7.2 42.8Z"
                fill="#EA4335"
            />
        </svg>
    );
}

export default function PlaystoreWorkspaceSidebar({
    collapsed,
    onToggle,
    onTopUp,
}) {
    const pathname = usePathname();
    const router = useRouter();

    // Backend application user
    const user = useAuthStore((state) => state.user);

    // Firebase user is kept separately
    const firebaseUser = useAuthStore((state) => state.firebaseUser);

    const loading = useAuthStore((state) => state.loading);
    const clearAuth = useAuthStore((state) => state.clearAuth);

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [showCreditPurchaseModal, setShowCreditPurchaseModal] =
        useState(false);

    const menuItems = loading
        ? []
        : user
            ? workspaceMenu.authenticated
            : workspaceMenu.guest;

    const renderMenuItems = () =>
        menuItems.map((item) => {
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
                    className={`flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-md px-[15px] py-3 text-sm font-medium transition-all duration-200 ${isActive
                        ? "bg-gradient-to-r from-[#188038] to-[#34A853] text-white shadow-lg shadow-[0_4px_14px_rgba(24,128,56,0.22)]"
                        : "text-[#C6DCCB] hover:bg-[#34A853]/10 hover:text-white"
                        }`}
                >
                    {Icon && (
                        <Icon
                            size={17}
                            strokeWidth={2}
                            className="shrink-0"
                        />
                    )}

                    <span
                        aria-hidden={collapsed}
                        className={labelClass(collapsed)}
                    >
                        {item.title}
                    </span>
                </Link>
            );
        });

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);

            await signOut(auth);

            // Clear application auth state
            clearAuth();

            // Reset shared credit state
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

    // Backend User model fields
    const userName =
        user?.display_name ||
        user?.full_name ||
        "My Account";

    const userEmail = user?.email || "";

    const userPhoto = user?.photo_url || null;

    const userInitial = userName.charAt(0).toUpperCase();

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

                            {/* <div className="mt-1 flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4500]" />
                                <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-orange-100/65">
                                    Playstore Workspace
                                </span>
                            </div> */}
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
                <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-3">
                    {loading ? (
                        <div className="flex justify-center px-2 py-3 text-[#B9DCC2]">
                            <Loader2 size={18} className="animate-spin" />
                        </div>
                    ) : (
                        <div className="flex flex-col gap-5">

                            {/* Other Workspaces */}
                            <div>
                                {/* Fixed-height heading wrapper: identical height in both states */}
                                <div className="mb-2 flex h-4 items-center">
                                    {collapsed ? (
                                        <div className="mx-auto h-px w-6 bg-white/15" />
                                    ) : (
                                        <p className="px-3 text-[9px] font-bold uppercase leading-none tracking-[0.16em] text-[#B9DCC2]/45 whitespace-nowrap">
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
                                                {/* Active indicator bar */}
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
                                className={`flex h-11 items-center justify-center rounded-md bg-gradient-to-r from-[#188038] to-[#34A853] text-sm font-semibold text-white shadow-md shadow-green-950/20 transition-all hover:brightness-110 ${collapsed ? "gap-0 px-0" : "gap-2.5 px-3"
                                    }`}
                            >
                                <Plus size={18} strokeWidth={2.5} className="shrink-0" />

                                <span
                                    aria-hidden={collapsed}
                                    className={collapsibleLabelClass(collapsed)}
                                >
                                    Start New Analysis
                                </span>
                            </Link>

                            {/* Divider */}
                            <div className="border-t border-white/10" />

                            {/* Play Store Menu */}
                            <div>
                                {/* Fixed-height heading wrapper: identical height in both states */}
                                <div className="mb-2 flex h-4 items-center">
                                    {collapsed ? (
                                        <div className="mx-auto h-px w-6 bg-white/15" />
                                    ) : (
                                        <p className="px-3 text-[9px] font-bold uppercase leading-none tracking-[0.16em] text-[#B9DCC2]/45 whitespace-nowrap">
                                            Play Store
                                        </p>
                                    )}
                                </div>

                                <nav className="flex flex-col gap-2">
                                    {renderMenuItems()}
                                </nav>
                            </div>

                        </div>
                    )}
                </div>

                {/* Bottom Section */}
                {!loading && (
                    <div className="relative z-20 shrink-0 px-3 pt-4 pb-3">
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
                                    className="flex w-full items-center gap-3 overflow-hidden rounded-lg px-1.5 py-3 text-left transition-colors hover:bg-white/10"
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