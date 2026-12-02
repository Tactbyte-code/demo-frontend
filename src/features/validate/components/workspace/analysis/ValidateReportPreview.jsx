"use client";

import { useEffect, useRef } from "react";
import {
    LockKeyhole,
    Sparkles,
    ShieldCheck,
} from "lucide-react";

const parameters = [
    {
        title: "Problem and pain-point severity",
        score: "78.4",
        weight: "22%",
        rating: "Strong",
        color: "bg-emerald-500",
        width: "78.4%",
    },
    {
        title: "Market size and growth",
        score: "86.5",
        weight: "15%",
        rating: "Strong",
        color: "bg-emerald-500",
        width: "86.5%",
    },
    {
        title: "Competition and differentiation",
        score: "64.2",
        weight: "11%",
        rating: "Moderate",
        color: "bg-indigo-500",
        width: "64.2%",
    },
    {
        title: "Demand signals",
        score: "82.6",
        weight: "22%",
        rating: "Strong",
        color: "bg-emerald-500",
        width: "82.6%",
    },
    {
        title: "Unit economics and pricing",
        score: "71.3",
        weight: "11%",
        rating: "Strong",
        color: "bg-emerald-500",
        width: "71.3%",
    },
    {
        title: "Startup cost and runway",
        score: "59.8",
        weight: "5%",
        rating: "Moderate",
        color: "bg-indigo-500",
        width: "59.8%",
    },
    {
        title: "Feasibility and regulatory risk",
        score: "76.2",
        weight: "7%",
        rating: "Strong",
        color: "bg-emerald-500",
        width: "76.2%",
    },
    {
        title: "Funding climate and survival",
        score: "68.4",
        weight: "4%",
        rating: "Moderate",
        color: "bg-indigo-500",
        width: "68.4%",
    },
    {
        title: "Macro and timing",
        score: "73.6",
        weight: "3%",
        rating: "Strong",
        color: "bg-emerald-500",
        width: "73.6%",
    },
];

const reportTabs = [
    { label: "Overview", score: null },
    { label: "Pain Points", score: "78.4" },
    { label: "Market", score: "86.5" },
    { label: "Demand", score: "82.6" },
    { label: "Competition", score: "64.2" },
    { label: "Unit Economics", score: "71.3" },
    { label: "Cost", score: "59.8" },
    { label: "Regulatory", score: "76.2" },
    { label: "Funding", score: "68.4" },
    { label: "Macro", score: "73.6" },
    { label: "Assumptions", score: null },
    { label: "Data & Sources", score: null },
];

const ParameterCard = ({ parameter }) => {
    return (
        <div className="rounded-2xl border border-[#E5EAF2] bg-white p-4">
            <div className="mb-2 flex items-start justify-between gap-3">
                <h3 className="text-sm font-medium leading-5 text-[#40516D]">
                    {parameter.title}
                </h3>

                <span className="shrink-0 text-xl font-bold text-[#172033]">
                    {parameter.score}
                </span>
            </div>

            <div className="h-[7px] overflow-hidden rounded-full bg-[#EEF2F7]">
                <div
                    className={`h-full rounded-full ${parameter.color}`}
                    style={{ width: parameter.width }}
                />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-[#91A1BA]">
                    Weight {parameter.weight}
                </span>

                <span className="rounded-full border border-[#D5F3E5] bg-[#F0FDF6] px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
                    {parameter.rating}
                </span>
            </div>
        </div>
    );
};

const ValidateReportPreview = ({
    idea = "AI-powered platform for identifying and solving everyday problems",
    onUnlock,
    generatedAt = new Date(),
}) => {
    const promptRef = useRef(null);

    // Bring the login prompt to the centre of the viewport when the preview
    // appears. The short delay lets the progress panel finish swapping out,
    // so the position is measured against the final layout.
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            promptRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }, 150);

        return () => clearTimeout(timeoutId);
    }, []);

    const formattedDate = new Date(generatedAt).toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
        }
    );

    return (
        <div
            id="validate-report-preview"
            className="relative w-full overflow-hidden rounded-2xl border border-[#E5EAF2] bg-white"
        >
            {/* Blurred Report Content */}
            <div
                aria-hidden="true"
                className="pointer-events-none select-none"
            >
                <div className="origin-top scale-[0.99] blur-[5px]">

                    {/* Report Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EDF4] px-5 py-4 sm:px-7">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                COMPLETED
                            </span>

                            <span className="text-sm text-[#71819D]">
                                Generated {formattedDate}
                            </span>

                            <span className="hidden text-[#A4B0C2] sm:inline">
                                ·
                            </span>

                            <span className="text-sm text-[#71819D]">
                                Idea validation report
                            </span>
                        </div>

                        <div className="rounded-lg border border-[#E5EAF2] px-4 py-2 text-sm font-medium text-[#40516D]">
                            Print / save PDF
                        </div>
                    </div>

                    {/* Report Overview */}
                    <div className="px-5 pb-7 pt-5 sm:px-7">
                        <h1 className="mb-7 break-words text-3xl font-bold tracking-tight text-[#151D30]">
                            {idea}
                        </h1>

                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">

                            {/* Main Report Content */}
                            <div className="min-w-0">

                                {/* Target Segment and Problem */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="rounded-2xl bg-[#F7F9FC] p-5 shadow-[0_8px_25px_rgba(15,23,42,0.07)]">
                                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#687D9C]">
                                            Target Segment
                                        </p>

                                        <p className="text-base leading-6 text-[#25334C]">
                                            Global internet users looking for a simpler and more effective way to solve everyday problems.
                                        </p>
                                    </div>

                                    <div className="rounded-2xl bg-[#F7F9FC] p-5 shadow-[0_8px_25px_rgba(15,23,42,0.07)]">
                                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#687D9C]">
                                            Problem
                                        </p>

                                        <p className="text-base leading-6 text-[#25334C]">
                                            Users struggle with existing solutions due to fragmented experiences, limited accessibility and inefficient workflows.
                                        </p>
                                    </div>
                                </div>

                                {/* Parameter Snapshot */}
                                <div className="mt-7">
                                    <h2 className="mb-4 text-base font-bold text-[#202B40]">
                                        Parameter snapshot
                                    </h2>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                        {parameters.map((parameter) => (
                                            <ParameterCard
                                                key={parameter.title}
                                                parameter={parameter}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Score Summary Panel */}
                            <aside className="rounded-[20px] border border-[#E5EAF2] bg-white p-6 shadow-sm">
                                <div className="flex justify-center">
                                    <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-[14px] border-[#E2E8F0]">
                                        <div className="text-center">
                                            <p className="text-3xl font-bold text-[#172033]">
                                                74.6
                                            </p>

                                            <p className="text-sm text-[#71819D]">
                                                out of 100
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 text-center">
                                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
                                        Promising
                                    </span>

                                    <p className="mt-3 text-sm font-medium text-amber-600">
                                        Medium confidence
                                    </p>
                                </div>

                                <div className="mt-6">
                                    <div className="grid grid-cols-4 gap-1">
                                        {[
                                            "Weak",
                                            "Mixed",
                                            "Promising",
                                            "Strong",
                                        ].map((label, index) => (
                                            <div key={label}>
                                                <div
                                                    className={`h-2 rounded-full ${index < 3
                                                        ? "bg-[#6477FF]"
                                                        : "bg-[#E2E8F0]"
                                                        }`}
                                                />

                                                <p className="mt-2 text-center text-[10px] text-[#91A1BA]">
                                                    {label}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <p className="mt-4 text-center text-xs leading-5 text-[#91A1BA]">
                                        0–100, higher is more favourable for launching
                                    </p>
                                </div>

                                <div className="mt-6 space-y-3">
                                    <div className="rounded-xl bg-[#EAFBF3] p-4">
                                        <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                            Strongest Area
                                        </p>

                                        <div className="mt-1 flex items-center justify-between gap-2">
                                            <span className="text-sm font-medium text-[#25334C]">
                                                Market size and growth
                                            </span>

                                            <span className="font-bold text-emerald-700">
                                                86.5
                                            </span>
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-[#FFF0F1] p-4">
                                        <p className="text-[10px] font-bold uppercase tracking-wide text-rose-600">
                                            Weakest Area
                                        </p>

                                        <div className="mt-1 flex items-center justify-between gap-2">
                                            <span className="text-sm font-medium text-[#25334C]">
                                                Competition
                                            </span>

                                            <span className="font-bold text-rose-600">
                                                64.2
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-[#F7F9FC] p-4 text-center">
                                        <p className="text-2xl font-bold text-[#172033]">
                                            9/9
                                        </p>

                                        <p className="mt-1 text-xs text-[#71819D]">
                                            Parameters scored
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[#F7F9FC] p-4 text-center">
                                        <p className="text-2xl font-bold text-[#172033]">
                                            55
                                        </p>

                                        <p className="mt-1 text-xs text-[#71819D]">
                                            Evidence items used
                                        </p>
                                    </div>
                                </div>
                            </aside>
                        </div>

                        {/* Verdict */}
                        <div className="mt-7 rounded-2xl border-l-4 border-[#6657FF] bg-[#EEF0FF] px-5 py-5">
                            <p className="text-base leading-7 text-[#252452]">
                                <strong>Verdict:</strong>{" "}
                                The idea demonstrates promising market potential, with encouraging demand signals and opportunities for differentiation. Further validation is recommended before launch.
                            </p>
                        </div>
                    </div>

                    {/* Report Tabs */}
                    <div className="flex flex-wrap gap-2 border-t border-[#E5EAF2] px-5 py-3 sm:px-7">
                        {reportTabs.map((tab, index) => (
                            <div
                                key={tab.label}
                                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${index === 0
                                    ? "bg-[#563BFF] text-white"
                                    : "text-[#40516D]"
                                    }`}
                            >
                                {tab.label}

                                {tab.score && (
                                    <span
                                        className={`rounded-md px-1.5 py-0.5 text-xs ${index === 0
                                            ? "bg-white/20 text-white"
                                            : "bg-[#F1F4F8] text-[#40516D]"
                                            }`}
                                    >
                                        {tab.score}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Centred Login Prompt */}
            <div className="absolute inset-0 z-10 flex items-center justify-center px-5 py-10">
                <div
                    ref={promptRef}
                    className="w-full max-w-[430px] rounded-lg border border-white/15 bg-[#241536] px-7 py-8 text-center shadow-2xl shadow-purple-950/25 sm:px-10"
                >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md border border-purple-300/20 bg-purple-400/15 text-purple-200">
                        <LockKeyhole className="h-7 w-7" />
                    </div>

                    <div className="mt-5 flex items-center justify-center gap-2">
                        <Sparkles className="h-4 w-4 text-purple-300" />

                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-purple-200">
                            Your report is ready
                        </span>

                        <Sparkles className="h-4 w-4 text-purple-300" />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold leading-tight text-white">
                        Unlock your complete idea validation report
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-purple-100/70">
                        Your AI-powered analysis is complete. Sign in to access your market insights, pain points, demand signals, feasibility assessment and recommendations.
                    </p>

                    <button
                        type="button"
                        onClick={onUnlock}
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-[#7024E8] via-[#A22BDD] to-[#F02D87] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-950/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple-950/40"
                    >
                        <LockKeyhole className="h-4 w-4" />
                        Unlock Full Report
                    </button>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-purple-200/60">
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        Your analysis is saved securely
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ValidateReportPreview;