"use client";

import { useEffect, useState } from "react";
import {
    ArrowRight,
    Sparkles,
    Lightbulb,
    BrainCircuit,
    ChartNoAxesCombined,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/getToken";
import { initializeGuestSession } from "@/lib/api/guest";
import { useCreateQuery } from "../../hooks/useCreateQuery";
import { useGenerateContext } from "@/features/validate/hooks/useGenerateContext";
import {
    triggerSearch,
    generateSummary,
    getStatus,
    triggerFilter,
    triggerExtract,
    triggerScore,
} from "@/features/validate/api/validate.api";
import {
    STAGE_LABELS,
    STATUS,
    PIPELINE_STEPS,
    STATUS_TO_STEP,
} from "@/utils/validate/status";
import { useCreditStore } from "@/store/useCreditStore";
import { useAuthStore } from "@/store/authStore";
import ProductHeader from "@/components/layout/ProductHeader";
import LoginModal from "@/components/auth/loginModal/LoginModal";
import { claimGuestReports } from "@/features/guest/guest.api";
import ValidateAnalysisProgress from "../workspace/analysis/ValidateAnalysisProgress";
import { scrollToSection } from "@/lib/scrollToSection";
import ValidateReportPreview from "../workspace/analysis/ValidateReportPreview";
import CreditPurchaseModal from "@/components/credits/CreditPurchaseModal";

const POLL_INTERVAL_MS = 3000;

const steps = [
    {
        number: "1",
        title: "Share your idea",
        description: "Tell us about your concept",
        icon: Lightbulb,
    },
    {
        number: "2",
        title: "AI researches it",
        description: "We analyze market data",
        icon: BrainCircuit,
    },
    {
        number: "3",
        title: "Get your insights",
        description: "Make informed decisions",
        icon: ChartNoAxesCombined,
    },
];

const normalizeStatus = (response) => {
    const raw =
        typeof response === "string" ? response : response?.status;

    return typeof raw === "string"
        ? raw.toUpperCase()
        : undefined;
};

const ValidateIdeaHero = () => {
    const router = useRouter();

    const [idea, setIdea] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [activeQueryId, setActiveQueryId] = useState(null);
    const [activeQueryIsGuest, setActiveQueryIsGuest] = useState(false);

    const [currentStage, setCurrentStage] = useState(
        STATUS.INITIALIZED
    );

    const [currentStageLabel, setCurrentStageLabel] = useState(
        STAGE_LABELS[STATUS.INITIALIZED]
    );

    const [statusFetched, setStatusFetched] = useState(false);

    const [hasError, setHasError] = useState(false);

    const [failureReason, setFailureReason] = useState(
        "An unexpected error occurred while analyzing your idea."
    );

    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showCreditPurchaseModal, setShowCreditPurchaseModal] = useState(false);
    const [pendingIdea, setPendingIdea] = useState(null);
    const [completedQueryId, setCompletedQueryId] = useState(null);
    const [requiresLogin, setRequiresLogin] = useState(false);
    const [claimingReports, setClaimingReports] = useState(false);

    const user = useAuthStore((state) => state.user);
    const authLoading = useAuthStore((state) => state.loading);

    const { mutateAsync: submitIdea } = useCreateQuery();

    const { mutateAsync: triggerGenerateContext } = useGenerateContext();

    const isCompleted = currentStage === STATUS.COMPLETED;

    const checkCreditsBeforeAnalysis = async () => {
        await useCreditStore.getState().getCredits(true);

        const { credits, hasFetched } = useCreditStore.getState();

        if (!hasFetched) {
            throw new Error("Unable to verify your credit balance. Please try again.");
        }

        if (credits < 66) {
            setShowCreditPurchaseModal(true);
            return false;
        }

        return true;
    };

    // Submit the validation query and keep the user on the hero.
    const submitValidation = async (ideaText, isGuest = false) => {
        const payload = {
            idea: ideaText,
        };

        const data = await submitIdea(payload);

        const queryId = data?.id;
        const status = data?.status;

        if (!queryId || !status) {
            throw new Error("No query ID was returned from the server.");
        }

        if (status !== "CREATED") {
            throw new Error(
                "Failed to start idea validation. Please try again."
            );
        }

        // Reset progress state for the newly created analysis.
        setActiveQueryIsGuest(isGuest);
        setActiveQueryId(queryId);
        setCurrentStage(STATUS.INITIALIZED);
        setCurrentStageLabel(STAGE_LABELS[STATUS.INITIALIZED]);
        setStatusFetched(false);
        setHasError(false);
        setFailureReason(
            "An unexpected error occurred while analyzing your idea."
        );
        setCompletedQueryId(null);
        setRequiresLogin(false);
    };

    const handleValidate = async (e) => {
        e.preventDefault();

        const trimmedIdea = idea.trim();

        if (trimmedIdea.length < 10) {
            setError("Please describe your idea in at least 10 characters.");
            return;
        }

        if (isSubmitting || activeQueryId) return;

        try {
            setError("");
            setIsSubmitting(true);

            const token = await getToken();

            // Authenticated users must have at least 66 credits.
            if (token) {
                const hasEnoughCredits = await checkCreditsBeforeAnalysis();

                if (!hasEnoughCredits) return;
            } else {
                // Initialize a guest session only for anonymous visitors.
                const guestSession = await initializeGuestSession();

                // Returning guests must log in before starting another analysis.
                if (guestSession?.guest_session_created === false) {
                    setPendingIdea(trimmedIdea);
                    setShowLoginModal(true);
                    return;
                }
            }

            await submitValidation(trimmedIdea, !token);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.message ||
                "Failed to submit validation query"
            );

            console.error("Query submission error:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleIdeaChange = (e) => {
        setIdea(e.target.value);

        if (error) {
            setError("");
        }

        e.target.style.height = "auto";
        e.target.style.height = `${e.target.scrollHeight}px`;
    };

    // Resume a pending submission after a returning guest logs in.
    const handleLoginSuccess = async () => {
        const ideaText = pendingIdea;

        if (ideaText) {
            try {
                setError("");
                setIsSubmitting(true);

                const token = await getToken();

                if (!token) {
                    throw new Error("Authentication failed. Please try again.");
                }

                const hasEnoughCredits = await checkCreditsBeforeAnalysis();

                if (!hasEnoughCredits) {
                    setShowLoginModal(false);
                    return;
                }

                setShowLoginModal(false);
                setPendingIdea(null);

                await submitValidation(ideaText, false);
            } catch (err) {
                setError(
                    err.response?.data?.detail ||
                    err.message ||
                    "Failed to submit validation query"
                );

                console.error("Validation submission error:", err);
            } finally {
                setIsSubmitting(false);
            }

            return;
        }

        // Claim a completed guest report before opening its report page.
        if (!completedQueryId || claimingReports) return;

        setClaimingReports(true);

        try {
            await claimGuestReports({
                feature: "validate",
                reportId: completedQueryId,
            });

            setShowLoginModal(false);

            router.replace(
                `/validate-idea/${completedQueryId}/report`
            );
        } catch (err) {
            console.error("Failed to claim guest report:", err);
            setShowLoginModal(false);
        } finally {
            setClaimingReports(false);
        }
    };

    // Determine the state of each pipeline step.
    const getStepState = (stepKey) => {
        const stepOrder = PIPELINE_STEPS.map((step) => step.key);

        const mappedStage =
            STATUS_TO_STEP[currentStage] ?? currentStage;

        const currentIndex = stepOrder.indexOf(mappedStage);
        const targetIndex = stepOrder.indexOf(stepKey);

        if (currentStage === STATUS.COMPLETED) {
            return "completed";
        }

        if (currentIndex === -1) {
            return "upcoming";
        }

        if (targetIndex < currentIndex) {
            return "completed";
        }

        if (targetIndex === currentIndex) {
            return "active";
        }

        return "upcoming";
    };

    const completedSteps = PIPELINE_STEPS.filter(
        (step) => getStepState(step.key) === "completed"
    ).length;

    const handleUnlockReport = () => {
        setShowLoginModal(true);
    };

    // scroll effect
    useEffect(() => {
        if (!activeQueryId) return;

        const timeoutId = setTimeout(() => {
            scrollToSection("validate-analysis-progress");
        }, 150);

        return () => clearTimeout(timeoutId);
    }, [activeQueryId]);

    // Handle completion after the analysis pipeline finishes.
    useEffect(() => {
        if (!completedQueryId || authLoading || requiresLogin) {
            return;
        }

        if (activeQueryIsGuest || !user) {
            setRequiresLogin(true);
            // setShowLoginModal(true);
            return;
        }

        router.replace(
            `/validate-idea/${completedQueryId}/report`
        );
    }, [
        completedQueryId,
        authLoading,
        user,
        requiresLogin,
        activeQueryIsGuest,
        router,
    ]);

    // Poll the validation pipeline and trigger each processing stage.
    useEffect(() => {
        if (!activeQueryId) return;

        let cancelled = false;
        let isProcessing = false;
        let timeoutId = null;

        const firedActions = new Set();

        const stopPolling = () => {
            if (timeoutId) {
                clearTimeout(timeoutId);
                timeoutId = null;
            }
        };

        const scheduleNextPoll = () => {
            if (cancelled) return;

            timeoutId = setTimeout(poll, POLL_INTERVAL_MS);
        };

        const runOnce = async (statusKey, action) => {
            if (firedActions.has(statusKey)) return null;

            firedActions.add(statusKey);
            isProcessing = true;

            try {
                return await action();
            } finally {
                isProcessing = false;
            }
        };

        const handleStageError = (message, error) => {
            console.error(message, error);

            stopPolling();

            setHasError(true);
            setFailureReason(message);
        };

        const handleStatus = async (status) => {
            if (!status) {
                console.warn("Could not determine status from response");
                return;
            }

            if (cancelled) return;

            setCurrentStage(status);

            setCurrentStageLabel(
                STAGE_LABELS[status] || `Status: ${status}`
            );

            switch (status) {
                case STATUS.CREATED: {
                    try {
                        await runOnce(
                            STATUS.CREATED,
                            () => triggerGenerateContext(activeQueryId)
                        );
                    } catch (error) {
                        handleStageError(
                            "Failed to generate context. Please try again.",
                            error
                        );
                    }

                    break;
                }

                case STATUS.VALIDATED: {
                    try {
                        await runOnce(
                            STATUS.VALIDATED,
                            () => triggerSearch(activeQueryId)
                        );
                    } catch (error) {
                        handleStageError(
                            "Failed to trigger search. Please try again.",
                            error
                        );
                    }

                    break;
                }

                case STATUS.SEARCH_COMPLETED: {
                    try {
                        await runOnce(
                            STATUS.SEARCH_COMPLETED,
                            () => triggerFilter(activeQueryId)
                        );
                    } catch (error) {
                        handleStageError(
                            "Failed to filter the research results. Please try again.",
                            error
                        );
                    }

                    break;
                }

                case STATUS.FILTERED: {
                    try {
                        await runOnce(
                            STATUS.FILTERED,
                            () => triggerExtract(activeQueryId)
                        );
                    } catch (error) {
                        handleStageError(
                            "Failed to extract insights. Please try again.",
                            error
                        );
                    }

                    break;
                }

                case STATUS.EXTRACTED: {
                    try {
                        await runOnce(
                            STATUS.EXTRACTED,
                            () => triggerScore(activeQueryId)
                        );
                    } catch (error) {
                        handleStageError(
                            "Failed to score the research results. Please try again.",
                            error
                        );
                    }

                    break;
                }

                case STATUS.SCORED: {
                    try {
                        await runOnce(
                            STATUS.SCORED,
                            () => generateSummary(activeQueryId)
                        );
                    } catch (error) {
                        handleStageError(
                            "Failed to generate the final summary. Please try again.",
                            error
                        );
                    }

                    break;
                }

                case STATUS.INITIALIZED:
                case STATUS.VALIDATING:
                case STATUS.SEARCHING:
                case STATUS.FILTERING:
                case STATUS.EXTRACTING:
                case STATUS.SCORING:
                case STATUS.SUMMARIZING: {
                    break;
                }

                case STATUS.COMPLETED: {
                    stopPolling();

                    useCreditStore.setState({
                        loadingCredits: true,
                    });

                    setCurrentStageLabel(
                        "Your idea analysis has been completed successfully."
                    );

                    setCompletedQueryId(activeQueryId);

                    break;
                }

                case STATUS.FAILED: {
                    stopPolling();

                    setHasError(true);

                    setFailureReason(
                        "The analysis could not be completed. Please try again."
                    );

                    break;
                }

                default: {
                    console.warn(
                        "Unhandled status from getStatus:",
                        status
                    );

                    break;
                }
            }
        };

        const poll = async () => {
            if (cancelled) return;

            if (isProcessing) {
                scheduleNextPoll();
                return;
            }

            try {
                const queryStatus = await getStatus(activeQueryId);

                if (cancelled) return;

                const status = normalizeStatus(queryStatus);

                if (status) {
                    setStatusFetched(true);
                }

                await handleStatus(status);

                if (
                    status === STATUS.COMPLETED ||
                    status === STATUS.FAILED ||
                    cancelled
                ) {
                    return;
                }
            } catch (error) {
                console.error(
                    "Error fetching validation status:",
                    error
                );

                if (!cancelled) {
                    stopPolling();
                    setHasError(true);

                    setFailureReason(
                        "Could not fetch the analysis status. Please try again."
                    );
                }

                return;
            }

            if (!cancelled) {
                scheduleNextPoll();
            }
        };

        poll();

        return () => {
            cancelled = true;
            stopPolling();
        };
    }, [activeQueryId, triggerGenerateContext]);

    // Reopen login modal from the guest report access message.
    const handleOpenLogin = () => {
        setShowLoginModal(true);
    };

    // Reset the progress UI to start another analysis.
    const handleStartNewAnalysis = () => {
        setActiveQueryId(null);
        setActiveQueryIsGuest(false);

        setCurrentStage(STATUS.INITIALIZED);
        setCurrentStageLabel(STAGE_LABELS[STATUS.INITIALIZED]);

        setStatusFetched(false);
        setHasError(false);

        setCompletedQueryId(null);
        setRequiresLogin(false);

        setFailureReason(
            "An unexpected error occurred while analyzing your idea."
        );

        setIdea("");
        setError("");
    };

    return (
        <>
            {/* Navbar */}
            <ProductHeader />

            {/* Hero Section */}
            <section
                id="validate-idea-hero"
                className="relative isolate min-h-screen overflow-hidden bg-[#FFFAFF] lg:min-h-screen"
            >
                {/* Background decoration */}
                <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                    <div
                        className="absolute right-0 top-0 h-[260px] w-[420px] opacity-[0.15]"
                        style={{
                            backgroundImage:
                                "radial-gradient(#A855F7 1.3px, transparent 1.3px)",
                            backgroundSize: "22px 22px",
                            maskImage:
                                "linear-gradient(to bottom left, black, transparent)",
                        }}
                    />

                    <div
                        className="absolute bottom-0 left-0 h-[240px] w-[380px] opacity-[0.10]"
                        style={{
                            backgroundImage:
                                "radial-gradient(#D946EF 1.3px, transparent 1.3px)",
                            backgroundSize: "22px 22px",
                            maskImage:
                                "linear-gradient(to top right, black, transparent)",
                        }}
                    />

                    <div className="absolute -right-40 top-20 h-[400px] w-[600px] rotate-[-25deg] rounded-[100%] border border-[#C084FC]/15" />

                    <div className="absolute -right-32 top-32 h-[320px] w-[500px] rotate-[-25deg] rounded-[100%] border border-[#EC4899]/15" />

                    <div className="absolute -left-40 top-[35%] h-[350px] w-[500px] rounded-full bg-[#E9D5FF]/20 blur-[100px]" />
                </div>

                {/* Main container */}
                <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col px-6 pb-5 pt-24 sm:px-10 lg:px-12 lg:pb-5 lg:pt-24">

                    {/* Hero content */}
                    <main className="flex flex-1 flex-col items-center justify-center py-12 lg:py-5">
                        <div className="mx-auto w-full max-w-[850px] text-center">

                            {/* Heading */}
                            <h1 className="mx-auto max-w-200 text-[36px] font-extrabold leading-[1.13] tracking-tight text-[#1C103E] sm:text-5xl lg:text-[56px]">
                                Your next big idea deserves{" "}
                                <span className="bg-linear-to-r from-[#7024E8] via-[#A22BDD] to-[#F02D87] bg-clip-text text-transparent">
                                    validation.
                                </span>
                            </h1>

                            {/* Idea Form */}
                            <form
                                onSubmit={handleValidate}
                                className="idea-form-glow mx-auto mt-8 w-full max-w-[790px] rounded-xl bg-white p-5 text-left shadow-[0_18px_55px_rgba(113,56,213,0.14)] transition-shadow duration-300 hover:shadow-[0_22px_65px_rgba(113,56,213,0.19)] sm:p-7"
                            >
                                <div className="mb-3 flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F2E6FF]">
                                        <Lightbulb className="h-5 w-5 text-[#8528DF]" />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="idea-input"
                                            className="text-base font-bold text-[#27144D] sm:text-lg"
                                        >
                                            What are you planning to build?
                                        </label>

                                        <p className="mt-0.5 text-xs text-[#88769F]">
                                            Describe your startup idea in your own words.
                                        </p>
                                    </div>
                                </div>

                                <textarea
                                    id="idea-input"
                                    value={idea}
                                    onChange={handleIdeaChange}
                                    placeholder="I want to build a platform that helps..."
                                    maxLength={2000}
                                    rows={3}
                                    disabled={!!activeQueryId}
                                    className="min-h-[110px] w-full resize-none overflow-hidden rounded-md border border-[#E7D2FF] bg-[#FCFAFF] px-5 py-4 text-sm font-medium leading-7 text-[#352344] outline-none transition placeholder:text-[#9384A9] focus:border-[#A855F7] focus:ring-4 focus:ring-[#A855F7]/10 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                                />

                                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-2 px-1">
                                        <Sparkles className="h-3.5 w-3.5 shrink-0 fill-[#8B35E8] text-[#8B35E8]" />

                                        <span className="text-xs font-medium text-[#725B99]">
                                            Be as descriptive as possible
                                        </span>
                                    </div>

                                    {!activeQueryId && (
                                        <button
                                            type="submit"
                                            disabled={isSubmitting || !idea.trim()}
                                            className="flex min-h-13 shrink-0 items-center justify-center gap-2 rounded-lg bg-linear-to-r from-[#7628ED] via-[#B22AE1] to-[#F02D83] px-7 text-sm font-bold text-white shadow-lg shadow-[#9326D5]/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#9326D5]/35 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                    Starting analysis...
                                                </>
                                            ) : (
                                                <>
                                                    Validate My Idea
                                                    <ArrowRight className="h-4 w-4" />
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>

                                {error && (
                                    <p className="px-1 pt-3 text-sm font-medium text-red-500">
                                        {error}
                                    </p>
                                )}
                            </form>

                            {/* Analysis Progress */}
                            {activeQueryId && (
                                <div
                                    id="validate-analysis-progress"
                                    className="relative left-1/2 mt-6 w-[min(1100px,calc(100vw-2rem))] -translate-x-1/2 scroll-mt-5 sm:w-[min(1100px,calc(100vw-5rem))]"
                                >
                                    {isCompleted && requiresLogin && !user ? (
                                        <ValidateReportPreview
                                            idea={idea}
                                            onUnlock={handleUnlockReport}
                                        />
                                    ) : (
                                        <ValidateAnalysisProgress
                                            currentStage={currentStage}
                                            currentStageLabel={currentStageLabel}
                                            statusFetched={statusFetched}
                                            hasError={hasError}
                                            failureReason={failureReason}
                                            isCompleted={isCompleted}
                                            requiresLogin={requiresLogin}
                                            user={user}
                                            showLoginModal={showLoginModal}
                                            completedSteps={completedSteps}
                                            getStepState={getStepState}
                                            onOpenLogin={handleOpenLogin}
                                            onStartNewAnalysis={handleStartNewAnalysis}
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    </main>

                    {/* How It Works */}
                    {!activeQueryId && (
                        <footer className="w-full shrink-0 pb-3 pt-5 lg:pt-3">
                            <div className="mx-auto max-w-[1050px]">

                                <div className="mb-5 flex items-center justify-center gap-3">
                                    <div className="h-px w-10 bg-gradient-to-r from-transparent to-[#D8B9F5]" />

                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B65B5]">
                                        How it works
                                    </p>

                                    <div className="h-px w-10 bg-gradient-to-l from-transparent to-[#D8B9F5]" />
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center md:gap-4">
                                    {steps.map((step, index) => {
                                        const Icon = step.icon;

                                        return (
                                            <div key={step.number} className="contents">
                                                <div className="group relative flex items-center gap-4 rounded-2xl border border-[#E9DDF5] bg-white px-5 py-4 shadow-[0_4px_18px_rgba(75,35,120,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D2B4F0] hover:shadow-[0_12px_28px_rgba(113,56,213,0.11)]">

                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F3E8FF] to-[#FCE7F3] transition-transform duration-300 group-hover:scale-105">
                                                        <Icon
                                                            className="h-6 w-6 text-[#8528DF]"
                                                            strokeWidth={1.8}
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <div className="mb-1 flex items-center gap-2">
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#A27BC8]">
                                                                Step {step.number}
                                                            </span>
                                                        </div>

                                                        <h3 className="text-sm font-bold tracking-tight text-[#29154F] sm:text-base">
                                                            {step.title}
                                                        </h3>

                                                        <p className="mt-1 text-xs font-medium leading-5 text-[#88769F]">
                                                            {step.description}
                                                        </p>
                                                    </div>
                                                </div>

                                                {index !== steps.length - 1 && (
                                                    <div className="hidden items-center justify-center md:flex">
                                                        <ArrowRight
                                                            className="h-5 w-5 text-[#C4A3E5]"
                                                            strokeWidth={1.8}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </footer>
                    )}
                </div>
            </section>

            {/* Login Modal */}
            {showLoginModal && (
                <LoginModal
                    onClose={() => {
                        setShowLoginModal(false);
                        setPendingIdea(null);
                    }}
                    onLoginSuccess={handleLoginSuccess}
                />
            )}

            {showCreditPurchaseModal && (
                <CreditPurchaseModal
                    isOpen={showCreditPurchaseModal}
                    onClose={() => setShowCreditPurchaseModal(false)}
                    user={user}
                    onPurchaseSuccess={() => {
                        useCreditStore.getState().getCredits(true);
                    }}
                    redirectAfterPurchase={false}
                />
            )}
        </>
    );
};

export default ValidateIdeaHero;