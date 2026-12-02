"use client";

import {
    ArrowRight,
    LockKeyhole,
    Sparkles,
    XCircle,
} from "lucide-react";
import { FaCheckCircle, FaSpinner } from "react-icons/fa";
import {
    PIPELINE_STEPS,
} from "@/utils/validate/status";

const ValidateAnalysisProgress = ({
    currentStage,
    currentStageLabel,
    statusFetched,
    hasError,
    failureReason,
    isCompleted,
    requiresLogin,
    user,
    showLoginModal,
    completedSteps,
    getStepState,
    onOpenLogin,
    onStartNewAnalysis,
}) => {
    return (
        <div className="w-full overflow-hidden rounded-3xl border border-purple-100/80 bg-white text-left shadow-[0_16px_60px_rgba(40,19,68,0.08)]">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#7138D5] via-[#A43AC2] to-[#E044A0]" />

            <div className="flex flex-col gap-6 p-5 sm:gap-7 sm:p-7">
                {/* Progress Header */}
                <div className="flex flex-col items-center space-y-3 text-center">
                    <div
                        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${isCompleted
                                ? "bg-emerald-50"
                                : hasError
                                    ? "bg-rose-50"
                                    : "bg-gradient-to-br from-purple-50 to-pink-50"
                            }`}
                    >
                        {hasError ? (
                            <XCircle className="h-8 w-8 text-rose-500" />
                        ) : isCompleted ? (
                            <FaCheckCircle className="text-3xl text-emerald-500" />
                        ) : (
                            <FaSpinner className="animate-spin text-3xl text-[#8B42CC]" />
                        )}

                        <div
                            className={`absolute inset-0 rounded-2xl ring-1 ${isCompleted
                                    ? "ring-emerald-200"
                                    : hasError
                                        ? "ring-rose-200"
                                        : "ring-purple-200/60"
                                }`}
                        />
                    </div>

                    <div>
                        <div
                            className={`mb-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 ${hasError
                                    ? "border-rose-200 bg-rose-50"
                                    : isCompleted
                                        ? "border-emerald-200 bg-emerald-50"
                                        : "border-purple-100 bg-purple-50"
                                }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${hasError
                                        ? "bg-rose-500"
                                        : isCompleted
                                            ? "bg-emerald-500"
                                            : "animate-pulse bg-[#A43AC2]"
                                    }`}
                            />

                            <span
                                className={`text-[10px] font-bold uppercase tracking-[0.16em] ${hasError
                                        ? "text-rose-700"
                                        : isCompleted
                                            ? "text-emerald-700"
                                            : "text-[#7138D5]"
                                    }`}
                            >
                                {hasError
                                    ? "Analysis failed"
                                    : isCompleted
                                        ? "Analysis completed"
                                        : "Analysis in progress"}
                            </span>
                        </div>

                        <h2 className="text-lg font-bold tracking-tight text-[#281344] sm:text-xl">
                            {hasError
                                ? "Something went wrong"
                                : isCompleted
                                    ? "Your Idea Analysis Is Ready!"
                                    : "Processing Your Idea Validation"}
                        </h2>

                        <p className="mt-2 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
                            {hasError
                                ? failureReason
                                : statusFetched
                                    ? currentStageLabel
                                    : "Connecting to analysis pipeline..."}
                        </p>
                    </div>
                </div>

                {/* Guest Report Access */}
                {isCompleted &&
                    requiresLogin &&
                    !user &&
                    !showLoginModal && (
                        <div className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-5 sm:p-6">
                            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-200/30 blur-2xl" />

                            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7138D5] to-[#C12D9B] text-white shadow-lg shadow-purple-200">
                                    <LockKeyhole size={22} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex items-center gap-2">
                                        <Sparkles
                                            size={15}
                                            className="text-[#9333C8]"
                                        />

                                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#7138D5]">
                                            One last step
                                        </span>
                                    </div>

                                    <h3 className="text-base font-bold text-[#281344] sm:text-lg">
                                        Your full report is ready!
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                                        Log in or create an account to unlock your complete idea validation report and save this analysis to your account.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={onOpenLogin}
                                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7138D5] to-[#C12D9B] px-5 text-sm font-semibold text-white shadow-lg shadow-purple-200/60 transition-all hover:-translate-y-0.5 hover:shadow-xl"
                                >
                                    Log in to view report
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                {/* Pipeline */}
                {statusFetched && (
                    <>
                        <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-100 to-transparent" />

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 sm:text-xs">
                                    Execution Pipeline
                                </span>

                                <span
                                    className={`text-[10px] font-semibold sm:text-xs ${isCompleted
                                            ? "text-emerald-600"
                                            : "text-[#8B42CC]"
                                        }`}
                                >
                                    {completedSteps} / {PIPELINE_STEPS.length} completed
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5">
                                {PIPELINE_STEPS.map((step, index) => {
                                    const state = getStepState(step.key);

                                    let stepStyles =
                                        "border-slate-200 bg-slate-50/80 text-slate-400";

                                    let icon = (
                                        <span className="h-4 w-4 rounded-full border-2 border-slate-300" />
                                    );

                                    let statusLabel = "Pending";

                                    if (state === "completed") {
                                        stepStyles =
                                            "border-emerald-200 bg-emerald-50/70 text-emerald-800";

                                        statusLabel = "Completed";

                                        icon = (
                                            <FaCheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
                                        );
                                    } else if (state === "active") {
                                        stepStyles =
                                            "border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50/70 text-[#54258D] shadow-sm ring-1 ring-purple-100";

                                        statusLabel = "Running";

                                        icon = (
                                            <FaSpinner className="h-4 w-4 shrink-0 animate-spin text-[#A43AC2]" />
                                        );
                                    }

                                    return (
                                        <div
                                            key={step.key}
                                            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 transition-all duration-300 sm:gap-4 sm:px-4 sm:py-3.5 ${stepStyles}`}
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/80 text-xs font-bold text-current">
                                                    {String(index + 1).padStart(2, "0")}
                                                </span>

                                                <span className="truncate text-xs font-semibold sm:text-sm">
                                                    {step.title}
                                                </span>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <span className="hidden text-[10px] font-bold uppercase tracking-wider opacity-75 sm:inline">
                                                    {statusLabel}
                                                </span>

                                                {icon}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}

                {/* Error Action */}
                {hasError && (
                    <button
                        type="button"
                        onClick={onStartNewAnalysis}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#7138D5] to-[#C12D9B] px-5 text-sm font-semibold text-white shadow-lg shadow-purple-200/60 transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-fit sm:self-center"
                    >
                        Start a new analysis
                        <ArrowRight size={16} />
                    </button>
                )}

                {/* Footer Note */}
                {!hasError && (
                    <div
                        className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${isCompleted
                                ? "border-emerald-100 bg-emerald-50/70"
                                : "border-purple-100 bg-[#FAF7FF]"
                            }`}
                    >
                        <div
                            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${isCompleted
                                    ? "bg-emerald-500"
                                    : "bg-[#A43AC2]"
                                }`}
                        />

                        <p className="text-xs leading-5 text-slate-600">
                            {isCompleted
                                ? "All analysis stages have been completed successfully. Your research is ready."
                                : "We're evaluating your idea across multiple stages. You can keep this page open while the analysis runs."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ValidateAnalysisProgress;
