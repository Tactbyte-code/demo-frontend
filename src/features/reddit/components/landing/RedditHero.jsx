"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    ArrowRight,
    Search,
    MessageCircle,
    Users,
    TrendingUp,
    Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import ProductHeader from "@/components/layout/ProductHeader";
import { useCreateQuery } from "../../hooks/useCreateQuery";
import { useAuthStore } from "@/store/authStore";
import { useCreditStore } from "@/store/useCreditStore";
import CreditPurchaseModal from "@/components/credits/CreditPurchaseModal";
import { getToken } from "@/lib/getToken";
import { initializeGuestSession } from "@/lib/api/guest";
import { claimGuestReports } from "@/features/guest/guest.api";
import LoginModal from "@/components/auth/loginModal/LoginModal";
import RedditAnalysisProgress from "../workspace/analysis/RedditAnalysisProgress";
import RedditReportPreview from "../workspace/analysis/RedditReportPreview";
import { scrollToSection } from "@/lib/scrollToSection";

const insights = [
    {
        icon: MessageCircle,
        title: "Real conversations",
        description: "Explore what people are actually discussing.",
    },
    {
        icon: Users,
        title: "Audience insights",
        description: "Understand your potential customers.",
    },
    {
        icon: TrendingUp,
        title: "Market signals",
        description: "Discover trends, needs, and opportunities.",
    },
];

const reportPath = (queryId) => `/reddit/${queryId}/report`;

// Heading top margin (px) before and during an inline analysis.
const TITLE_MARGIN_IDLE = 60;
const TITLE_MARGIN_ACTIVE = 112;

// Distance (px) between the viewport top and the progress panel after scrolling.
// Smaller value = the page scrolls further, so the panel sits higher on screen.
const SCROLL_TARGET_OFFSET = 24;

// Duration (ms) of the scroll animation.
const SCROLL_DURATION_MS = 1100;

const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Smoothly scrolls the window to `targetY`. Returns a cancel function.
// The animation stops immediately if the user scrolls manually.
const smoothScrollToY = (targetY, duration = SCROLL_DURATION_MS) => {
    const startY = window.scrollY;
    const distance = targetY - startY;

    if (Math.abs(distance) < 2) return () => { };

    let frameId = null;
    let startTime = null;
    let cancelled = false;

    const cleanup = () => {
        cancelled = true;
        if (frameId) cancelAnimationFrame(frameId);
        window.removeEventListener("wheel", cleanup);
        window.removeEventListener("touchstart", cleanup);
        window.removeEventListener("keydown", cleanup);
    };

    const step = (now) => {
        if (cancelled) return;
        if (startTime === null) startTime = now;

        const progress = Math.min((now - startTime) / duration, 1);
        window.scrollTo(0, startY + distance * easeInOutCubic(progress));

        if (progress < 1) {
            frameId = requestAnimationFrame(step);
        } else {
            cleanup();
        }
    };

    window.addEventListener("wheel", cleanup, { passive: true });
    window.addEventListener("touchstart", cleanup, { passive: true });
    window.addEventListener("keydown", cleanup);

    frameId = requestAnimationFrame(step);

    return cleanup;
};

// Breathing room (px) kept below the progress panel.
const PROGRESS_BOTTOM_GAP = 48;

// Asks ProductHeader to stay hidden while the inline analysis is displayed.
const setProductHeaderLock = (locked) => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
        new CustomEvent("product-header:lock", { detail: { locked } })
    );
};

export default function RedditHero() {
    const router = useRouter();
    const progressRef = useRef(null);

    const [query, setQuery] = useState("");
    const [error, setError] = useState("");

    const { mutateAsync: submitRedditQuery, isPending } = useCreateQuery();

    const user = useAuthStore((state) => state.user);
    const authLoading = useAuthStore((state) => state.loading);
    const getCredits = useCreditStore((state) => state.getCredits);

    const [showCreditPurchaseModal, setShowCreditPurchaseModal] = useState(false);
    const [isCheckingCredits, setIsCheckingCredits] = useState(false);

    const [showLoginModal, setShowLoginModal] = useState(false);
    const [pendingQuery, setPendingQuery] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Inline analysis state.
    const [activeQueryId, setActiveQueryId] = useState(null);
    const [analysisCompleted, setAnalysisCompleted] = useState(false);

    // Height (px) of the spacer below the progress panel.
    const [spacerHeight, setSpacerHeight] = useState(0);

    // Guest report access state.
    const [guestAccessRequired, setGuestAccessRequired] = useState(false);
    const [claimingReports, setClaimingReports] = useState(false);

    const checkCredits = async () => {
        await getCredits(true);

        const { credits, hasFetched } = useCreditStore.getState();

        if (!hasFetched) {
            throw new Error(
                "Unable to verify your credit balance. Please try again."
            );
        }

        if (credits < 30) {
            setShowCreditPurchaseModal(true);
            return false;
        }

        return true;
    };

    const createAnalysis = async (queryText) => {
        const data = await submitRedditQuery(queryText);

        if (!data?.id) {
            throw new Error("No query ID was returned from the server.");
        }

        setQuery(queryText);
        setActiveQueryId(data.id);
        setAnalysisCompleted(false);
        setGuestAccessRequired(false);

        return data.id;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedQuery = query.trim();

        if (trimmedQuery.length < 10) {
            setError("Your query must be at least 10 characters long.");
            return;
        }

        if (isSubmitting || activeQueryId) return;

        try {
            setError("");
            setIsSubmitting(true);

            const token = await getToken();

            if (!token) {
                const guestSession = await initializeGuestSession();
                console.log('guest session: ', guestSession);

                if (guestSession?.guest_session_created === false) {
                    setPendingQuery(trimmedQuery);
                    setShowLoginModal(true);
                    return;
                }
            }

            if (token) {
                setIsCheckingCredits(true);

                const hasEnoughCredits = await checkCredits();

                if (!hasEnoughCredits) return;
            }

            await createAnalysis(trimmedQuery);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.message ||
                "Failed to start Reddit analysis."
            );

            console.error("Reddit submission error:", err);
        } finally {
            setIsSubmitting(false);
            setIsCheckingCredits(false);
        }
    };

    const handleLoginSuccess = async () => {
        // Login before starting an analysis.
        if (pendingQuery) {
            const queryText = pendingQuery;

            setShowLoginModal(false);
            setPendingQuery(null);

            try {
                setError("");
                setIsSubmitting(true);

                const token = await getToken();

                if (!token) {
                    throw new Error("Authentication failed. Please try again.");
                }

                setIsCheckingCredits(true);

                const hasEnoughCredits = await checkCredits();

                if (!hasEnoughCredits) return;

                await createAnalysis(queryText);

            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    err.message ||
                    "Failed to start Reddit analysis."
                );

                console.error("Reddit submission error:", err);
            } finally {
                setIsSubmitting(false);
                setIsCheckingCredits(false);
            }

            return;
        }

        // Login after a guest analysis has completed.
        if (!activeQueryId || !guestAccessRequired || claimingReports) {
            return;
        }

        setClaimingReports(true);

        try {
            await claimGuestReports({
                feature: "reddit",
                reportId: activeQueryId,
            });

            setShowLoginModal(false);
            router.replace(reportPath(activeQueryId));

        } catch (err) {
            console.error("Failed to claim guest Reddit report:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to unlock your report. Please try again."
            );

            setShowLoginModal(false);
        } finally {
            setClaimingReports(false);
        }
    };

    // While an inline analysis is active, keep the navbar hidden.
    // The lock is released when the analysis is reset or the hero unmounts.
    useEffect(() => {
        if (!activeQueryId) return;

        setProductHeaderLock(true);

        return () => setProductHeaderLock(false);
    }, [activeQueryId]);

    // Keep only as much empty space below the progress panel as is needed
    // for the page to scroll the panel to its target position. As the panel
    // grows (steps, guest preview), the spacer shrinks, so the document height
    // stays stable and no extra blank area is left behind.
    useEffect(() => {
        if (!activeQueryId) {
            setSpacerHeight(0);
            return;
        }

        const el = progressRef.current;
        if (!el) return;

        const updateSpacer = () => {
            const needed =
                window.innerHeight -
                SCROLL_TARGET_OFFSET -
                el.offsetHeight -
                PROGRESS_BOTTOM_GAP;

            setSpacerHeight(Math.max(0, Math.round(needed)));
        };

        updateSpacer();

        const observer = new ResizeObserver(updateSpacer);
        observer.observe(el);
        window.addEventListener("resize", updateSpacer);

        return () => {
            observer.disconnect();
            window.removeEventListener("resize", updateSpacer);
        };
    }, [activeQueryId]);

    // Smoothly scroll the progress panel towards the top of the viewport
    // when the analysis starts. The delay lets the heading's push-down
    // animation and the panel's fade-in finish, so the target is measured
    // against the final layout.
    useEffect(() => {
        if (!activeQueryId) return;

        let cancelScroll = null;

        const timeout = setTimeout(() => {
            const el = progressRef.current;
            if (!el) return;

            const targetY =
                el.getBoundingClientRect().top +
                window.scrollY -
                SCROLL_TARGET_OFFSET;

            cancelScroll = smoothScrollToY(Math.max(0, targetY));
        }, 350);

        return () => {
            clearTimeout(timeout);
            cancelScroll?.();
        };
    }, [activeQueryId]);

    // The progress component reports completion.
    const handleAnalysisComplete = useCallback(() => {
        setAnalysisCompleted(true);
    }, []);

    // Authenticated users go directly to their report.
    // Guests see the blurred preview and choose when to log in.
    useEffect(() => {
        if (!analysisCompleted || authLoading || !activeQueryId) return;

        if (user) {
            // A guest who has just logged in must claim the report first.
            // handleLoginSuccess performs that claim.
            if (guestAccessRequired) return;

            router.replace(reportPath(activeQueryId));
            return;
        }

        setGuestAccessRequired(true);
    }, [
        analysisCompleted,
        authLoading,
        guestAccessRequired,
        user,
        activeQueryId,
        router,
    ]);

    const handleStartNewAnalysis = () => {
        setActiveQueryId(null);
        setAnalysisCompleted(false);
        setGuestAccessRequired(false);
        setShowLoginModal(false);
        setQuery("");
        setError("");
    };

    return (
        <>
            <ProductHeader />

            <section
                id="reddit-hero"
                className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-[#FFF9F6]"
            >
                {/* Background decoration */}
                <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                    <div
                        className="absolute right-0 top-0 h-[280px] w-[380px] opacity-[0.12]"
                        style={{
                            backgroundImage:
                                "radial-gradient(#FF4500 1.3px, transparent 1.3px)",
                            backgroundSize: "22px 22px",
                            maskImage:
                                "linear-gradient(to bottom left, black, transparent)",
                        }}
                    />

                    <div className="absolute -left-40 bottom-[-180px] h-[420px] w-[420px] rounded-full bg-[#FF4500]/[0.06] blur-[100px]" />

                    <div className="absolute -right-40 top-[25%] h-[380px] w-[380px] rounded-full bg-[#FFB69E]/20 blur-[110px]" />

                    <div className="absolute -right-32 top-[20%] h-[360px] w-[520px] rotate-[-25deg] rounded-[100%] border border-[#FF4500]/[0.07]" />

                    <div className="absolute -right-20 top-[27%] h-[280px] w-[420px] rotate-[-25deg] rounded-[100%] border border-[#FF4500]/[0.06]" />
                </div>

                <main className="mx-auto flex w-full max-w-300 flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:py-6">
                    <div className="w-full max-w-5xl text-center">
                        {/* Heading: pushed down while the inline analysis is shown */}
                        <motion.div
                            initial={false}
                            animate={{
                                marginTop: activeQueryId
                                    ? TITLE_MARGIN_ACTIVE
                                    : TITLE_MARGIN_IDLE,
                            }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="mx-auto max-w-3xl"
                        >
                            <h1 className="text-[36px] font-extrabold leading-[1.14] tracking-tight text-[#1A1A1B] sm:text-5xl lg:text-[56px]">
                                Discover what people are{" "}
                                <span className="text-[#FF4500]">
                                    really talking about.
                                </span>
                            </h1>
                        </motion.div>

                        {/* Query box */}
                        <div className="relative mx-auto mt-9 w-full max-w-185">
                            <motion.div
                                animate={{
                                    opacity: [0.35, 0.65, 0.35],
                                    scale: [0.95, 1.08, 0.95],
                                }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="pointer-events-none absolute -inset-x-16 -inset-y-12 rounded-[50%] bg-[#FF4500]/15 blur-[65px]"
                            />

                            <motion.div
                                animate={{
                                    opacity: [0.15, 0.35, 0.15],
                                    rotate: [-3, 3, -3],
                                    scaleX: [0.9, 1.08, 0.9],
                                }}
                                transition={{
                                    duration: 6,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="pointer-events-none absolute -inset-x-24 -inset-y-20 overflow-hidden"
                            >
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: `
                                            conic-gradient(
                                                from 250deg at 50% 50%,
                                                transparent 0deg,
                                                rgba(255,69,0,0.09) 18deg,
                                                transparent 38deg,
                                                rgba(255,130,80,0.12) 55deg,
                                                transparent 78deg,
                                                rgba(255,69,0,0.08) 105deg,
                                                transparent 130deg
                                            )
                                        `,
                                        filter: "blur(22px)",
                                    }}
                                />
                            </motion.div>

                            <motion.div
                                animate={{
                                    opacity: [0.25, 0.6, 0.25],
                                    scaleX: [0.85, 1.1, 0.85],
                                }}
                                transition={{
                                    duration: 3.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="pointer-events-none absolute -bottom-5 left-[10%] right-[10%] h-10 rounded-full bg-[#FF4500]/25 blur-2xl"
                            />

                            <form
                                onSubmit={handleSubmit}
                                className="relative z-10 mx-auto w-full rounded-lg border border-[#F2D8CE] bg-white p-3 text-left shadow-[0_16px_50px_rgba(255,69,0,0.12)] transition-shadow duration-300 focus-within:shadow-[0_18px_60px_rgba(255,69,0,0.2)] sm:p-4"
                            >
                                <div className="mt-2 flex items-center gap-3 px-2 pb-2">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#FFF0EA]">
                                        <Search className="h-5 w-5 text-[#FF4500]" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-[#292322]">
                                            What do you want to research?
                                        </p>

                                        <p className="mt-0.5 text-xs text-[#9A8D89]">
                                            Enter a topic, product, brand, or problem.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 px-2 py-2">
                                    <textarea
                                        value={query}
                                        onChange={(e) => {
                                            setQuery(e.target.value);

                                            if (error) {
                                                setError("");
                                            }
                                        }}
                                        rows={2}
                                        maxLength={2000}
                                        disabled={!!activeQueryId}
                                        placeholder="e.g. What do people dislike about existing project management tools?"
                                        className="min-h-[85px] w-full resize-none rounded-md border border-[#F1E5E0] bg-[#FFFCFA] px-4 py-3 text-sm leading-7 text-[#292322] outline-none transition placeholder:text-[#A99B96] focus:border-[#FF8A65] focus:ring-4 focus:ring-[#FF4500]/[0.07] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                                    />
                                </div>

                                <div className="flex flex-col gap-3 px-1 pt-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-2 text-xs text-[#9A8179]">
                                        <Sparkles className="h-3.5 w-3.5 text-[#FF7043]" />
                                        Insights from real community discussions
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={
                                            isPending ||
                                            isCheckingCredits ||
                                            isSubmitting ||
                                            !!activeQueryId ||
                                            !query.trim()
                                        }
                                        className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-[#FF4500] px-7 text-sm font-bold text-white shadow-md shadow-[#FF4500]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E83F00] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isCheckingCredits || isSubmitting || isPending ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                Starting analysis...
                                            </>
                                        ) : activeQueryId ? (
                                            <>
                                                Analysis in progress
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            </>
                                        ) : (
                                            <>
                                                Analyze Reddit
                                                <ArrowRight className="h-4 w-4" />
                                            </>
                                        )}
                                    </button>
                                </div>

                                {error && (
                                    <p className="px-2 pt-3 text-sm font-medium text-red-500">
                                        {error}
                                    </p>
                                )}
                            </form>
                        </div>

                        {/* Inline pipeline progress */}
                        <AnimatePresence mode="wait">
                            {activeQueryId && (
                                <motion.div
                                    ref={progressRef}
                                    id="reddit-analysis-progress"
                                    key={activeQueryId}
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                    className="relative left-1/2 mt-10 w-[calc(100%+40px)] max-w-215 -translate-x-1/2 scroll-mt-6 text-left sm:w-[calc(100%+80px)]"
                                >
                                    <RedditAnalysisProgress
                                        queryId={activeQueryId}
                                        onCompleted={handleAnalysisComplete}
                                        onStartNewAnalysis={handleStartNewAnalysis}
                                    />

                                    {/* Guest report preview */}
                                    {guestAccessRequired && analysisCompleted && !user && (
                                        <RedditReportPreview
                                            query={query}
                                            onLoginClick={() => setShowLoginModal(true)}
                                        />
                                    )}

                                    {claimingReports && (
                                        <p className="mt-3 text-center text-xs font-medium text-slate-500">
                                            Unlocking your Reddit report...
                                        </p>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Adaptive scroll space: only as tall as needed to let the
                            progress panel reach its scroll target, then shrinks to 0. */}
                        {activeQueryId && (
                            <div
                                className="w-full shrink-0"
                                style={{ height: spacerHeight }}
                                aria-hidden="true"
                            />
                        )}

                        {/* Supporting information / insights */}
                        {!activeQueryId && (
                            <div className="mx-auto mt-12 grid w-full max-w-300 grid-cols-1 gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center lg:mt-14">
                                {insights.map((item, index) => {
                                    const Icon = item.icon;

                                    return (
                                        <div key={item.title} className="contents">
                                            <motion.div
                                                initial={{ opacity: 0, y: 16 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{
                                                    duration: 0.5,
                                                    delay: 0.15 + index * 0.12,
                                                    ease: "easeOut",
                                                }}
                                                whileHover={{
                                                    y: -4,
                                                    transition: { duration: 0.2 },
                                                }}
                                                className="group relative overflow-hidden rounded-lg border border-[#F2E5DF] bg-white/80 px-5 py-5 text-left shadow-[0_4px_18px_rgba(80,40,20,0.035)] transition-all duration-300 hover:border-[#FFC6B2] hover:shadow-[0_12px_28px_rgba(255,69,0,0.08)]"
                                            >
                                                <div className="absolute left-0 top-0 h-[2px] w-full bg-linear-to-r from-[#FF4500]/70 via-[#FF9675]/40 to-transparent opacity-60 transition-opacity group-hover:opacity-100" />

                                                <div className="flex items-start gap-4">
                                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#FFF0EA] transition-all duration-300 group-hover:bg-[#FFE3D8]">
                                                        <Icon
                                                            className="h-5 w-5 text-[#FF4500]"
                                                            strokeWidth={1.8}
                                                        />
                                                    </div>

                                                    <div className="min-w-0 pt-0.5">
                                                        <h3 className="text-sm font-bold tracking-tight text-[#39302D]">
                                                            {item.title}
                                                        </h3>

                                                        <p className="mt-1.5 text-xs leading-5 text-[#94847E]">
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="absolute bottom-2 right-3 text-[28px] font-black leading-none text-[#FF4500]/[0.045]">
                                                    0{index + 1}
                                                </span>
                                            </motion.div>

                                            {index !== insights.length - 1 && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.7 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{
                                                        duration: 0.4,
                                                        delay: 0.4 + index * 0.15,
                                                    }}
                                                    className="hidden items-center justify-center sm:flex"
                                                >
                                                    <ArrowRight
                                                        className="h-5 w-5 text-[#FF9675]"
                                                        strokeWidth={1.8}
                                                    />
                                                </motion.div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>
            </section>

            <CreditPurchaseModal
                isOpen={showCreditPurchaseModal}
                onClose={() => setShowCreditPurchaseModal(false)}
                user={user}
                onPurchaseSuccess={() => getCredits(true)}
                redirectAfterPurchase={true}
            />

            {showLoginModal && (
                <LoginModal
                    onClose={() => {
                        setShowLoginModal(false);

                        if (pendingQuery) {
                            setPendingQuery(null);
                        }
                    }}
                    onLoginSuccess={handleLoginSuccess}
                />
            )}
        </>
    );
}