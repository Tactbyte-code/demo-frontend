"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaCheckCircle, FaSpinner } from "react-icons/fa";
import {
    LoaderCircle,
    RefreshCw,
    Smartphone,
    XCircle,
} from "lucide-react";
import { useCreditStore } from "@/store/useCreditStore";
import { useAuthStore } from "@/store/authStore";
import LoginModal from "@/components/auth/loginModal/LoginModal";
import { claimGuestReports } from "@/features/guest/guest.api";
import {
    getQuery,
    getQueryStatus,
    triggerFetch,
    triggerSummarize,
    retryFetch,
    retrySummarize,
} from "@/lib/api/playstore";
import {
    PIPELINE_STEPS,
    PSTATUS,
    STAGE_LABELS,
    STATUS_PROGRESS,
    STATUS_TO_STEP,
    POLL_INTERVAL_MS,
    normalizeStatus,
} from "@/utils/playstore/status";
import PlaystoreReportPreview from "./PlaystoreReportPreview";

const GREEN = "#01875F";

const reportPath = (queryId) => `/playstore/${queryId}/report`;

export default function PlaystoreAnalysisProgress({
    queryId,
    isGuest = false,
}) {
    const router = useRouter();

    const user = useAuthStore((state) => state.user);
    const authLoading = useAuthStore((state) => state.loading);
    const getCredits = useCreditStore((state) => state.getCredits);

    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isError, setIsError] = useState(false);
    const [retrying, setRetrying] = useState(false);
    const [pollVersion, setPollVersion] = useState(0);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [claimingReports, setClaimingReports] = useState(false);
    const [claimError, setClaimError] = useState("");

    const firedRef = useRef(new Set());
    const creditsRefreshedRef = useRef(false);
    const redirectRef = useRef(false);
    const previewRef = useRef(null);

    const status = normalizeStatus(data);
    const isCompleted = status === PSTATUS.COMPLETED;
    const isFailed = status === PSTATUS.FAILED;

    // Reset component state when a different query is supplied.
    useEffect(() => {
        setData(null);
        setIsLoading(true);
        setIsError(false);
        setShowLoginModal(false);
        setClaimError("");

        firedRef.current = new Set();
        creditsRefreshedRef.current = false;
        redirectRef.current = false;
    }, [queryId]);

    // ── Status-driven pipeline polling ────────────────────────────────────────
    useEffect(() => {
        if (!queryId) return;

        let cancelled = false;
        let timeoutId = null;

        firedRef.current = new Set();

        const poll = async () => {
            try {
                const statusData = await getQueryStatus(queryId);

                if (cancelled) return;

                setData((previous) => ({
                    ...previous,
                    ...statusData,
                }));

                setIsLoading(false);
                setIsError(false);

                const currentStatus = normalizeStatus(statusData);

                if (
                    currentStatus === PSTATUS.COMPLETED ||
                    currentStatus === PSTATUS.FAILED
                ) {
                    return;
                }

                // Step 1: Fetch Play Store reviews.
                if (currentStatus === PSTATUS.CREATED) {
                    const key = `${queryId}:fetch`;

                    if (!firedRef.current.has(key)) {
                        firedRef.current.add(key);

                        try {
                            const result = await triggerFetch(queryId);

                            if (cancelled) return;

                            setData((previous) => ({
                                ...previous,
                                ...result,
                            }));
                        } catch (error) {
                            if (cancelled) return;

                            console.error(
                                "Failed to trigger Play Store fetch:",
                                error
                            );

                            setData((previous) => ({
                                ...previous,
                                status: PSTATUS.FAILED,
                                failure_reason:
                                    error?.response?.data?.detail || "UNKNOWN",
                                failed_at_step: "fetch",
                            }));

                            return;
                        }
                    }
                }

                // Step 2: Generate the summary after reviews are fetched.
                if (currentStatus === PSTATUS.FETCH_COMPLETE) {
                    const key = `${queryId}:summarize`;

                    if (!firedRef.current.has(key)) {
                        firedRef.current.add(key);

                        try {
                            const result = await triggerSummarize(queryId);

                            if (cancelled) return;

                            setData((previous) => ({
                                ...previous,
                                ...result,
                            }));
                        } catch (error) {
                            if (cancelled) return;

                            console.error(
                                "Failed to trigger Play Store summary:",
                                error
                            );

                            setData((previous) => ({
                                ...previous,
                                status: PSTATUS.FAILED,
                                failure_reason:
                                    error?.response?.data?.detail || "UNKNOWN",
                                failed_at_step: "summarize",
                            }));

                            return;
                        }
                    }
                }

                timeoutId = setTimeout(poll, POLL_INTERVAL_MS);
            } catch (error) {
                if (cancelled) return;

                console.error(
                    "Failed to poll Play Store query status:",
                    error
                );

                setIsLoading(false);
                setIsError(true);
            }
        };

        const initialize = async () => {
            try {
                const queryData = await getQuery(queryId);

                if (cancelled) return;

                setData(queryData);
                setIsLoading(false);

                await poll();
            } catch (error) {
                if (cancelled) return;

                console.error(
                    "Failed to initialize Play Store analysis:",
                    error
                );

                setIsLoading(false);
                setIsError(true);
            }
        };

        initialize();

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [queryId, pollVersion]);

    // Refresh credits once when an authenticated analysis completes.
    useEffect(() => {
        if (
            isCompleted &&
            user &&
            !creditsRefreshedRef.current
        ) {
            creditsRefreshedRef.current = true;
            getCredits?.(true);
        }
    }, [isCompleted, user, getCredits]);

    // Only authenticated analyses navigate automatically.
    // Guest analyses remain on this page and show the blurred preview.
    useEffect(() => {
        if (
            isGuest ||
            !isCompleted ||
            authLoading ||
            !user ||
            redirectRef.current
        ) {
            return;
        }

        redirectRef.current = true;
        router.replace(reportPath(queryId));
    }, [isGuest, isCompleted, authLoading, user, router, queryId]);

    // When a guest's analysis completes, bring the login prompt to the
    // centre of the viewport. The delay lets the progress panel finish
    // swapping out for the preview before the position is measured.
    useEffect(() => {
        if (!isCompleted || !isGuest) return;

        const timeoutId = setTimeout(() => {
            const container = previewRef.current;
            if (!container) return;

            const target =
                container.querySelector("[data-login-prompt]") || container;

            target.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }, 150);

        return () => clearTimeout(timeoutId);
    }, [isCompleted, isGuest]);

    // Claim the guest report only after the user explicitly logs in.
    const handleLoginSuccess = async () => {
        if (claimingReports) return;

        setClaimingReports(true);
        setClaimError("");

        try {
            await claimGuestReports({
                feature: "playstore",
                reportId: queryId,
            });

            setShowLoginModal(false);
            router.replace(reportPath(queryId));
        } catch (error) {
            console.error("Failed to claim guest report:", error);

            setClaimError(
                error?.response?.data?.detail ||
                "We couldn't unlock your report. Please try again."
            );
        } finally {
            setClaimingReports(false);
        }
    };

    const handleRetry = async () => {
        if (retrying) return;

        setRetrying(true);
        setIsError(false);
        setIsLoading(true);

        try {
            const result =
                data?.failed_at_step === "summarize"
                    ? await retrySummarize(queryId)
                    : await retryFetch(queryId);

            firedRef.current.clear();

            setData((previous) => ({
                ...previous,
                ...result,
            }));

            setPollVersion((version) => version + 1);
        } catch (error) {
            console.error("Failed to retry Play Store analysis:", error);
            setIsLoading(false);
            setIsError(true);
        } finally {
            setRetrying(false);
        }
    };

    const handleStatusRetry = () => {
        setIsError(false);
        setIsLoading(true);
        setPollVersion((version) => version + 1);
    };

    const getStepState = (stepKey) => {
        if (isCompleted) return "completed";

        const order = PIPELINE_STEPS.map((step) => step.key);
        const current = order.indexOf(STATUS_TO_STEP[status]);
        const target = order.indexOf(stepKey);

        if (current === -1) return "upcoming";
        if (target < current) return "completed";
        if (target === current) return "active";

        return "upcoming";
    };

    const completedCount = PIPELINE_STEPS.filter(
        (step) => getStepState(step.key) === "completed"
    ).length;

    const progress = STATUS_PROGRESS[status] ?? 0;

    const subject =
        data?.app_name ||
        data?.app_title ||
        data?.query ||
        data?.app_id;

    // ── Initial loading ───────────────────────────────────────────────────────
    if (isLoading && !data) {
        return (
            <div className="mt-6 flex items-center justify-center gap-3 rounded-xl border border-emerald-100 bg-white px-5 py-6">
                <LoaderCircle
                    className="h-5 w-5 animate-spin"
                    style={{ color: GREEN }}
                />
                <p className="text-sm font-medium text-slate-500">
                    Connecting to analysis pipeline...
                </p>
            </div>
        );
    }

    // ── Polling error / pipeline failure ──────────────────────────────────────
    if (isError || isFailed) {
        return (
            <div className="mt-6 rounded-xl border border-rose-200 bg-white p-5">
                <div className="flex items-start gap-3">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />

                    <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-slate-800">
                            Analysis {isError ? "Status Unavailable" : "Failed"}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-rose-600">
                            {isError
                                ? "Could not fetch the status of this analysis."
                                : `Reason: ${data?.failure_reason || "UNKNOWN"}${data?.failed_at_step
                                    ? ` (during ${data.failed_at_step})`
                                    : ""
                                }`}
                        </p>

                        <button
                            type="button"
                            onClick={isError ? handleStatusRetry : handleRetry}
                            disabled={retrying || isLoading}
                            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#01875F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#016F4E] disabled:opacity-60"
                        >
                            <RefreshCw
                                className={`h-3.5 w-3.5 ${retrying || isLoading ? "animate-spin" : ""
                                    }`}
                            />
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ── Completed: guest gets preview, authenticated user gets workspace ──────
    if (isCompleted) {
        if (isGuest) {
            return (
                <>
                    <div ref={previewRef}>
                        <PlaystoreReportPreview
                            appName={data?.app_name || data?.app_title || "Your App"}
                            appId={data?.app_id || ""}
                            rating={
                                data?.rating ??
                                data?.app_rating ??
                                "4.4"
                            }
                            reviewCount={
                                data?.review_count ??
                                data?.total_reviews ??
                                "600"
                            }
                            onLoginClick={() => {
                                setClaimError("");
                                setShowLoginModal(true);
                            }}
                        />
                    </div>

                    {claimError && (
                        <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                            {claimError}
                        </p>
                    )}

                    {showLoginModal && (
                        <LoginModal
                            onClose={() => setShowLoginModal(false)}
                            onLoginSuccess={handleLoginSuccess}
                        />
                    )}
                </>
            );
        }

        // Authenticated user is being redirected to the report workspace.
        return (
            <div className="mt-6 flex items-center justify-center gap-3 rounded-xl border border-emerald-100 bg-white px-5 py-6">
                <LoaderCircle
                    className="h-5 w-5 animate-spin"
                    style={{ color: GREEN }}
                />
                <p className="text-sm font-medium text-slate-500">
                    Your report is ready. Opening your workspace...
                </p>
            </div>
        );
    }

    // ── Processing UI ─────────────────────────────────────────────────────────
    return (
        <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-100 bg-white text-left shadow-[0_12px_40px_rgba(1,135,95,0.07)]">
            <div className="h-1 w-full bg-linear-to-r from-[#00A0FF] via-[#00D95F] to-[#FFD500]" />

            <div className="p-5 sm:p-6">
                {subject && (
                    <div className="mb-5 flex items-center gap-3 rounded-lg border border-emerald-100 bg-[#F3FBF7] px-3 py-2.5">
                        <Smartphone className="h-4 w-4 shrink-0 text-[#01875F]" />

                        <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#01875F]">
                                Analyzing
                            </p>
                            <p className="truncate text-sm font-semibold text-[#0F2A22]">
                                {subject}
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex flex-col items-center text-center">
                    <FaSpinner
                        className="animate-spin text-3xl"
                        style={{ color: GREEN }}
                    />

                    <div className="mt-3">
                        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-[#F3FBF7] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#01875F]">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#01875F]" />
                            Analysis in progress
                        </span>

                        <h3 className="mt-2 text-lg font-bold tracking-tight text-[#0F2A22]">
                            Mining Play Store Reviews
                        </h3>

                        <p className="mt-1 text-xs font-medium text-slate-500">
                            {STAGE_LABELS[status] || `Status: ${status}`}
                        </p>
                    </div>

                    <div className="mt-4 w-full max-w-md">
                        <div className="relative h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                            <motion.div
                                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#00A0FF] via-[#00D95F] to-[#01875F]"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{
                                    duration: 0.7,
                                    ease: "easeOut",
                                }}
                            />
                        </div>

                        <p className="mt-1 text-right font-mono text-[11px] font-semibold text-[#01875F]">
                            {progress}%
                        </p>
                    </div>
                </div>

                <div className="my-5 h-px bg-emerald-100" />

                <div className="mb-3 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Execution Pipeline
                    </span>

                    <span className="text-xs font-semibold text-[#01875F]">
                        {completedCount} / {PIPELINE_STEPS.length} completed
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                    {PIPELINE_STEPS.map((step, index) => {
                        const state = getStepState(step.key);

                        let styles =
                            "border-slate-200 bg-slate-50 text-slate-400";
                        let label = "Pending";
                        let icon = (
                            <span className="h-4 w-4 rounded-full border-2 border-slate-300" />
                        );

                        if (state === "completed") {
                            styles =
                                "border-emerald-200 bg-emerald-50/70 text-emerald-800";
                            label = "Completed";
                            icon = (
                                <FaCheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
                            );
                        } else if (state === "active") {
                            styles =
                                "border-emerald-300 bg-gradient-to-r from-emerald-50 to-sky-50/70 text-[#065F46] shadow-sm";
                            label = "Running";
                            icon = (
                                <FaSpinner className="h-4 w-4 shrink-0 animate-spin text-[#01875F]" />
                            );
                        }

                        return (
                            <div
                                key={step.key}
                                className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-all ${styles}`}
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/80 text-[10px] font-bold">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold">
                                            {step.title}
                                        </p>

                                        {state === "active" && (
                                            <p className="truncate text-[10px] opacity-70">
                                                {step.hint}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    <span className="hidden text-[9px] font-bold uppercase tracking-wider opacity-75 sm:inline">
                                        {label}
                                    </span>
                                    {icon}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <p className="mt-4 rounded-lg border border-emerald-100 bg-[#F3FBF7] px-3 py-2.5 text-xs leading-5 text-slate-600">
                    We're reading through user reviews to surface what
                    people love and what frustrates them. You can keep
                    browsing while the analysis runs.
                </p>
            </div>
        </div>
    );
}