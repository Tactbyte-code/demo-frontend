
"use client";

import {
    BarChart3,
    Clock3,
    MessageSquare,
    Target,
    Zap,
    Sparkles,
    LockKeyhole,
    ArrowRight,
    CheckCircle2,
    FileText,
    ListChecks,
    Activity,
} from "lucide-react";
import { useEffect, useRef } from "react";

const tabs = [
    { label: "Overview", icon: BarChart3, active: true },
    { label: "Core Issues", icon: MessageSquare, count: 3 },
    { label: "Actions", icon: Target, count: 1 },
    { label: "Sources", icon: FileText, count: 10 },
    { label: "Signals", icon: Activity },
    { label: "Meta", icon: ListChecks },
];

function SectionHeader({ icon: Icon, title }) {
    return (
        <div className="flex items-center gap-2 border-b border-orange-100 px-5 py-4">
            <Icon size={17} className="text-orange-600" />
            <span className="text-xs font-bold tracking-[0.12em] text-slate-500 uppercase">
                {title}
            </span>
        </div>
    );
}

function Metric({ value, label }) {
    return (
        <div className="rounded-2xl border border-orange-100 bg-white px-5 py-5">
            <p className="text-3xl font-bold tracking-tight text-[#202020]">
                {value}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-500">
                {label}
            </p>
        </div>
    );
}

export default function RedditReportPreview({
    query = "Zomato food delivery issue in Guwahati",
    subreddits = "r/etsysellers, r/etsy, r/walmartcomplaints, r/ups, r/amazonprime",
    onLoginClick,
}) {
    const promptRef = useRef(null);

    // Bring the login prompt to the centre of the viewport when the preview
    // appears. The short delay lets the layout settle first, so the position
    // is measured against the final layout.
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            promptRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }, 150);

        return () => clearTimeout(timeoutId);
    }, []);

    return (
        <div className="relative mt-8 w-full">
            {/* Report Ready Banner */}
            <section className="my-10 rounded-lg border border-orange-200 bg-white p-5 shadow-sm shadow-orange-950/5 sm:px-7 sm:py-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4 sm:items-center">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-orange-100 text-orange-600 ring-1 ring-inset ring-orange-600/15">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 space-y-1">
                            <h2 className="text-lg font-bold tracking-tight text-[#252525] sm:text-xl">
                                Your Reddit report is ready!
                            </h2>
                            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                                We&apos;ve completed your Reddit analysis. Log in to unlock your findings, customer pain points and recommended actions.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:shrink-0 sm:flex-nowrap sm:justify-end sm:border-t-0 sm:pt-0">
                        <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                            <span className="h-2 w-2 rounded-full bg-orange-500" />
                            Analysis complete
                        </span>

                        {onLoginClick && (
                            <button
                                type="button"
                                onClick={onLoginClick}
                                className="inline-flex items-center gap-1.5 rounded-md bg-[#E9430B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D83C08] sm:text-sm"
                            >
                                Log in
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Blurred Report */}
            <div className="pointer-events-none select-none overflow-hidden rounded-2xl border border-orange-100 bg-[#FFF9F6] shadow-sm blur-[5px]">
                <div className="h-1.5 bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300" />

                {/* Report Header */}
                <div className="border-b border-orange-100 bg-white px-5 py-7 sm:px-8 sm:py-9">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <p className="mb-2 text-xs font-bold tracking-[0.16em] text-orange-600 uppercase">
                                Reddit Analysis · Multiple Subreddits
                            </p>

                            <h2 className="text-2xl font-bold tracking-tight text-[#202020] sm:text-3xl">
                                {query}
                            </h2>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400 sm:text-sm">
                                <span className="rounded-full bg-orange-50 px-3 py-1 text-orange-700">
                                    {subreddits}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock3 size={13} />
                                    Analysis completed
                                </span>
                            </div>
                        </div>

                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-600">
                            <span className="h-2 w-2 rounded-full bg-rose-500" />
                            Negative
                        </span>
                    </div>
                </div>

                {/* Report Tabs */}
                <div className="mt-5 rounded-xl border border-orange-100 bg-white p-2 shadow-sm">
                    <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;

                            return (
                                <div
                                    key={tab.label}
                                    className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-3 text-xs font-semibold sm:text-sm ${tab.active
                                        ? "bg-[#F04A12] text-white shadow-sm"
                                        : "text-slate-500"
                                        }`}
                                >
                                    <Icon size={15} />
                                    <span>{tab.label}</span>

                                    {tab.count !== undefined && (
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab.active
                                                ? "bg-white/20 text-white"
                                                : "bg-orange-100 text-orange-700"
                                                }`}
                                        >
                                            {tab.count}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Report Content */}
                <div className="space-y-5 px-1 py-6 sm:px-0">
                    {/* Summary Metrics */}
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <Metric value="33" label="Total signals" />
                        <Metric value="3" label="Themes" />
                        <Metric value="10" label="Posts analyzed" />
                        <Metric value="23" label="Comments analyzed" />
                    </div>

                    {/* Direct Answer */}
                    <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 px-5 py-6 sm:px-8">
                        <div className="mb-3 flex items-center gap-2">
                            <Sparkles size={17} className="text-orange-600" />
                            <span className="text-xs font-bold tracking-[0.14em] text-orange-700 uppercase">
                                Direct Answer
                            </span>
                        </div>

                        <p className="text-[15px] leading-8 text-[#343434] sm:text-lg sm:leading-[2.1rem]">
                            Reddit discussions reveal recurring customer frustrations
                            around delivery delays, unexpected charges and poor
                            communication. Users share workarounds, complaint
                            experiences and recommendations for resolving delivery
                            issues. These conversations highlight opportunities to
                            improve delivery reliability, customer support and
                            communication throughout the order journey.
                        </p>
                    </div>

                    {/* Executive Summary */}
                    <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white">
                        <div className="px-5 py-5 sm:px-7">
                            <p className="mb-3 text-xs font-bold tracking-[0.14em] text-orange-600 uppercase">
                                Executive Summary
                            </p>

                            <p className="text-sm leading-8 text-slate-600 sm:text-base">
                                The analyzed discussions contain customer experiences
                                about delivery logistics, service reliability and
                                complaint resolution. Users describe delayed orders,
                                difficulty reaching support, inconsistent delivery
                                updates and problems receiving refunds. The recurring
                                themes point towards opportunities to improve
                                transparency, delivery operations and customer
                                communication.
                            </p>
                        </div>
                    </div>

                    {/* Core Issues */}
                    <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white">
                        <SectionHeader
                            icon={MessageSquare}
                            title="Top Customer Issues"
                        />

                        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                            {[
                                {
                                    title: "Delivery Delays",
                                    description:
                                        "Customers report late deliveries and missed delivery estimates.",
                                    count: 14,
                                },
                                {
                                    title: "Poor Support",
                                    description:
                                        "Users describe difficulty getting timely help and resolution.",
                                    count: 11,
                                },
                                {
                                    title: "Refund Problems",
                                    description:
                                        "Discussions mention delayed refunds and unclear processes.",
                                    count: 8,
                                },
                            ].map((issue) => (
                                <div
                                    key={issue.title}
                                    className="rounded-xl border border-orange-100 bg-[#FFFAF7] p-4"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="text-sm font-semibold text-slate-700">
                                            {issue.title}
                                        </h3>
                                        <span className="rounded-full bg-orange-100 px-2 py-1 text-xs text-orange-700">
                                            {issue.count}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs leading-6 text-slate-500">
                                        {issue.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recommended Actions */}
                    <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white">
                        <SectionHeader
                            icon={Target}
                            title="Recommended Actions"
                        />

                        <div className="space-y-3 p-5">
                            {[
                                "Improve delivery tracking and status updates",
                                "Make customer support easier to reach",
                                "Clarify refund and complaint resolution timelines",
                            ].map((action, index) => (
                                <div
                                    key={action}
                                    className="flex items-center gap-3 rounded-xl bg-orange-50/70 p-4"
                                >
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                        {index + 1}
                                    </span>
                                    <span className="text-sm text-slate-600">
                                        {action}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sources */}
                    <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white">
                        <SectionHeader
                            icon={FileText}
                            title="Analyzed Sources"
                        />
                        <div className="space-y-3 p-5">
                            {[
                                "Reddit discussion · Delivery experience",
                                "Reddit discussion · Customer support complaint",
                                "Reddit discussion · Refund and resolution",
                            ].map((source) => (
                                <div
                                    key={source}
                                    className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600"
                                >
                                    {source}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Unlock Overlay */}
            <div className="absolute inset-x-0 bottom-0 top-[150px] z-10 flex items-center justify-center px-4 py-8 sm:top-[145px]">
                <div
                    ref={promptRef}
                    className="w-full max-w-md rounded-lg border border-white/10 bg-[#29201D] p-7 text-center shadow-2xl shadow-black/30 sm:p-9"
                >
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-md border border-orange-400/20 bg-orange-400/10">
                        <LockKeyhole size={28} className="text-orange-400" />
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-orange-300 uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                        Report generated successfully
                    </span>

                    <h3 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Unlock Your Full Report
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-300">
                        Your Reddit analysis is complete. Log in to explore
                        customer pain points, recurring themes, source discussions
                        and actionable recommendations.
                    </p>

                    <button
                        type="button"
                        onClick={onLoginClick}
                        className="mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#F04A12] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#FF5A22] active:scale-[0.98]"
                    >
                        Log in to unlock report
                        <ArrowRight size={17} />
                    </button>

                    <p className="mt-4 text-xs text-slate-400">
                        Your analysis is saved. You won&apos;t need to run it again.
                    </p>
                </div>
            </div>
        </div>
    );
};
