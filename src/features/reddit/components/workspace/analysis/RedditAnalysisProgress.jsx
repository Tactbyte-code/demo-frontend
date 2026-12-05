
"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
    AlertCircle,
    CheckCircle2,
    Circle,
    LoaderCircle,
    MessageSquare,
    RefreshCw,
} from "lucide-react";
import {
    useRedditQueryStatus,
    useTriggerSearch,
    useTriggerSummarize,
    useRetrySearch,
    useRetrySummarize,
} from "@/features/reddit/hooks/useRedditAnalysis";
import { notificationKeys } from "@/features/notifications/hooks/notifications.keys";
import {
    PIPELINE_STEPS,
    RSTATUS,
    STAGE_LABELS,
    STATUS_TO_STEP,
} from "@/utils/reddit/status";
import ClarifyPanel from "@/features/reddit/components/report/ClarifyPanel";

export default function RedditAnalysisProgress({
    queryId,
    onCompleted,
    onStartNewAnalysis,
}) {
    const queryClient = useQueryClient();

    const {
        data,
        isLoading,
        isError,
        refetch,
    } = useRedditQueryStatus(queryId);

    const status = data?.status;

    const isCompleted = status === RSTATUS.COMPLETED;
    const isFailed = status === RSTATUS.FAILED;
    const isClarifying = status === RSTATUS.CLARIFYING;

    const searchMutation = useTriggerSearch(queryId);
    const summarizeMutation = useTriggerSummarize(queryId);

    const retrySearch = useRetrySearch(queryId);
    const retrySummarize = useRetrySummarize(queryId);

    const firedRef = useRef(new Set());
    const completedRef = useRef(false);

    // Reset one-time actions whenever a different query is loaded.
    useEffect(() => {
        firedRef.current = new Set();
        completedRef.current = false;
    }, [queryId]);

    // Trigger the next pipeline stage based on the actual backend status.
    useEffect(() => {
        if (!status) return;

        if (status === RSTATUS.CLARIFIED) {
            const key = `${queryId}:${RSTATUS.CLARIFIED}`;

            if (firedRef.current.has(key)) return;

            firedRef.current.add(key);

            searchMutation.mutate(undefined, {
                onError: (error) => {
                    firedRef.current.delete(key);
                    console.error("Reddit search trigger failed:", error);
                },
            });
        }

        if (status === RSTATUS.SEARCH_COMPLETE) {
            const key = `${queryId}:${RSTATUS.SEARCH_COMPLETE}`;

            if (firedRef.current.has(key)) return;

            firedRef.current.add(key);

            summarizeMutation.mutate(undefined, {
                onError: (error) => {
                    firedRef.current.delete(key);
                    console.error("Reddit summarize trigger failed:", error);
                },
            });
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, queryId]);

    // Refresh notifications once the backend reports completion.
    useEffect(() => {
        if (!isCompleted || completedRef.current) return;

        completedRef.current = true;

        queryClient.invalidateQueries({
            queryKey: notificationKeys.all,
        });

        onCompleted?.();
    }, [isCompleted, onCompleted, queryClient]);

    // Determine the state of each pipeline step.
    const getStepState = (stepKey) => {
        if (isCompleted) return "completed";

        const order = PIPELINE_STEPS.map((step) => step.key);
        const current = order.indexOf(STATUS_TO_STEP[status]);
        const target = order.indexOf(stepKey);

        if (current === -1) return "upcoming";
        if (target < current) return "completed";

        if (target === current) {
            return isClarifying ? "waiting" : "active";
        }

        return "upcoming";
    };

    const completedCount = PIPELINE_STEPS.filter(
        (step) => getStepState(step.key) === "completed"
    ).length;

    const activeStep = PIPELINE_STEPS.find(
        (step) => getStepState(step.key) === "active"
    );

    const progressPercentage = isCompleted
        ? 100
        : Math.min(
            95,
            Math.max(
                5,
                ((completedCount + (activeStep ? 0.5 : 0)) /
                    PIPELINE_STEPS.length) *
                100
            )
        );

    const retrying = retrySearch.isPending || retrySummarize.isPending;

    const handleRetry = () => {
        firedRef.current = new Set();

        if (data?.failed_at_step === "summarize") {
            retrySummarize.mutate();
        } else {
            retrySearch.mutate();
        }
    };

    // Initial status request.
    if (isLoading) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-orange-100 bg-white p-8 shadow-[0_8px_30px_rgba(255,69,0,0.06)]">
                <LoaderCircle className="h-8 w-8 animate-spin text-[#FF4500]" />

                <p className="text-sm font-medium text-slate-500">
                    Connecting to the Reddit analysis pipeline...
                </p>
            </div>
        );
    }

    // Status request error.
    if (isError) {
        return (
            <div className="rounded-2xl border border-rose-100 bg-white p-6 text-center shadow-[0_8px_30px_rgba(255,69,0,0.06)]">
                <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />

                <h3 className="mt-3 text-base font-bold text-[#1A1A1B]">
                    Unable to load analysis progress
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    We couldn't retrieve the current status of your Reddit analysis.
                </p>

                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#FF4500] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E83F00]"
                >
                    <RefreshCw className="h-4 w-4" />
                    Try again
                </button>
            </div>
        );
    }

    // Pipeline failure.
    if (isFailed) {
        return (
            <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(255,69,0,0.06)]">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50">
                        <AlertCircle className="h-5 w-5 text-rose-500" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-[#1A1A1B]">
                            Reddit analysis failed
                        </h3>

                        <p className="mt-1 text-sm leading-5 text-rose-600">
                            {data?.failure_reason ||
                                "Something went wrong while processing your analysis."}
                        </p>
                    </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={handleRetry}
                        disabled={retrying}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#FF4500] px-5 text-sm font-semibold text-white transition hover:bg-[#E83F00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`}
                        />

                        {retrying ? "Retrying..." : "Retry analysis"}
                    </button>

                    <button
                        type="button"
                        onClick={onStartNewAnalysis}
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:border-orange-200 hover:text-[#FF4500]"
                    >
                        Start new analysis
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-orange-100/80 bg-white shadow-[0_12px_45px_rgba(255,69,0,0.08)]">
            {/* Top accent */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FF4500] via-[#FF6A33] to-[#FFA24D]" />

            <div className="flex flex-col gap-6 p-5 sm:p-7">
                {/* Analysis header */}
                <div className="flex flex-col items-center gap-3 text-center">
                    <div
                        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${isCompleted
                            ? "bg-emerald-50"
                            : isClarifying
                                ? "bg-orange-50"
                                : "bg-gradient-to-br from-orange-50 to-amber-50"
                            }`}
                    >
                        {isCompleted ? (
                            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                        ) : isClarifying ? (
                            <MessageSquare className="h-7 w-7 text-[#FF4500]" />
                        ) : (
                            <LoaderCircle className="h-8 w-8 animate-spin text-[#FF4500]" />
                        )}

                        <div className="absolute inset-0 rounded-2xl ring-1 ring-orange-200/70" />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-[#1A1A1B] sm:text-xl">
                            {isCompleted
                                ? "Your Reddit Analysis Is Ready!"
                                : isClarifying
                                    ? "Help us sharpen your search"
                                    : "Analyzing Reddit for you"}
                        </h2>

                        <p className="mt-1.5 text-sm font-medium text-slate-500">
                            {STAGE_LABELS[status] ||
                                (isCompleted
                                    ? "All analysis stages completed"
                                    : `Status: ${status || "Initializing"}`)}
                        </p>
                    </div>
                </div>

                {/* Query */}
                {data?.query && (
                    <div className="rounded-xl border border-orange-100 bg-[#FFF8F4] px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF4500]">
                            Your research query
                        </p>

                        <p className="mt-1 text-sm font-medium leading-6 text-[#1A1A1B]">
                            {data.query}
                        </p>
                    </div>
                )}

                {/* Inline clarification */}
                <AnimatePresence initial={false}>
                    {isClarifying && (
                        <motion.div
                            key="clarify"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50/70 via-white to-white p-5 shadow-[0_8px_30px_rgba(255,69,0,0.08)] sm:p-6">
                                <ClarifyPanel
                                    queryId={queryId}
                                    data={data}
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Progress bar */}
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                            Overall progress
                        </span>

                        <span className="text-sm font-bold tabular-nums text-[#FF4500]">
                            {Math.round(progressPercentage)}%
                        </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-orange-50">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercentage}%` }}
                            transition={{
                                duration: 0.6,
                                ease: "easeInOut",
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-[#FF4500] to-[#FF8A50]"
                        />
                    </div>
                </div>

                {/* Execution pipeline */}
                <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                            Execution Pipeline
                        </span>

                        <span className="text-xs font-semibold text-[#FF4500]">
                            {completedCount} / {PIPELINE_STEPS.length} completed
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                        {PIPELINE_STEPS.map((step, index) => {
                            const state = getStepState(step.key);

                            let styles =
                                "border-slate-200 bg-slate-50/80 text-slate-400";

                            let label = "Pending";

                            let icon = (
                                <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                            );

                            if (state === "completed") {
                                styles =
                                    "border-emerald-200 bg-emerald-50/70 text-emerald-800";

                                label = "Completed";

                                icon = (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                );
                            } else if (state === "active") {
                                styles =
                                    "border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50/70 text-[#B23A00] shadow-sm ring-1 ring-orange-100";

                                label = "Running";

                                icon = (
                                    <LoaderCircle className="h-4 w-4 shrink-0 animate-spin text-[#FF4500]" />
                                );
                            } else if (state === "waiting") {
                                styles =
                                    "border-orange-300 bg-orange-50 text-[#B23A00] shadow-sm ring-1 ring-orange-200";

                                label = "Needs input";

                                icon = (
                                    <span className="relative flex h-3 w-3">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4500] opacity-60" />
                                        <span className="relative inline-flex h-3 w-3 rounded-full bg-[#FF4500]" />
                                    </span>
                                );
                            }

                            return (
                                <div
                                    key={step.key}
                                    className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-all duration-300 ${styles}`}
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/80 text-xs font-bold text-current">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="truncate text-sm font-semibold">
                                            {step.title}
                                        </span>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        <span className="hidden text-[10px] font-bold uppercase tracking-wider opacity-75 sm:inline">
                                            {label}
                                        </span>

                                        {icon}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer note */}
                <div className="flex items-start gap-3 rounded-xl border border-orange-100 bg-[#FFF8F4] px-4 py-3.5">
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FF4500]" />

                    <p className="text-xs leading-5 text-slate-600">
                        {isClarifying
                            ? "Your answers will help us find the most relevant Reddit discussions. The analysis will resume once you submit your clarification."
                            : isCompleted
                                ? "All analysis stages have been completed successfully. Your research is ready."
                                : "We're digging through Reddit threads for you. You can keep this page open while the analysis runs."}
                    </p>
                </div>
            </div>
        </div>
    );
}
