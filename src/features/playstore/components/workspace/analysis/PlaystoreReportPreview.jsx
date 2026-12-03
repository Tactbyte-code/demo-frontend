
"use client";

import {
    BarChart3,
    Clock3,
    MessageSquare,
    Target,
    Zap,
    Quote,
    Star,
    Smartphone,
    Sparkles,
    LockKeyhole,
    ArrowRight,
    CheckCircle2,
} from "lucide-react";

const tabs = [
    { label: "Overview", icon: BarChart3, active: true },
    { label: "Themes", icon: MessageSquare, count: 5 },
    { label: "Next Steps", icon: Target, count: 4 },
    { label: "Signals", icon: Zap },
    { label: "Reviews", icon: Quote, count: 600 },
];

const ratings = [
    { label: "5★", count: 484, percentage: 80.7, color: "bg-emerald-500" },
    { label: "4★", count: 24, percentage: 4, color: "bg-emerald-500" },
    { label: "3★", count: 13, percentage: 2.2, color: "bg-amber-400" },
    { label: "2★", count: 13, percentage: 2.2, color: "bg-rose-400" },
    { label: "1★", count: 66, percentage: 11, color: "bg-rose-500" },
];

function SectionHeader({ icon: Icon, title }) {
    return (
        <div className="flex items-center gap-2 border-b border-emerald-100 px-5 py-4">
            <Icon size={17} className="text-emerald-600" />
            <span className="text-xs font-bold tracking-[0.12em] text-slate-500 uppercase">
                {title}
            </span>
        </div>
    );
}

function RatingBreakdown() {
    return (
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">
            <SectionHeader icon={Star} title="Rating Breakdown" />

            <div className="space-y-4 px-6 py-6">
                {ratings.map((rating) => (
                    <div key={rating.label} className="flex items-center gap-3">
                        <span className="w-6 shrink-0 text-xs font-medium text-slate-500">
                            {rating.label}
                        </span>

                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-emerald-50">
                            <div
                                className={`h-full rounded-full ${rating.color}`}
                                style={{ width: `${rating.percentage}%` }}
                            />
                        </div>

                        <span className="w-8 shrink-0 text-right text-xs text-slate-400">
                            {rating.count}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function PlaystoreReportPreview({
    appName = "Free Fire India",
    appId = "com.garena.game.ffi",
    rating = "4.4",
    reviewCount = "600",
    onLoginClick,
}) {
    return (
        <div className="relative mt-8 w-full">

            {/* Report Ready Banner */}
            <section
                aria-labelledby="report-ready-heading"
                className="my-12 rounded-lg border border-emerald-200/80 bg-white p-5 shadow-sm shadow-emerald-950/5 sm:px-7 sm:py-6"
            >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    {/* Zone 1 & 2: Anchor Icon + Structured Copy Stack */}
                    <div className="flex items-start gap-4 sm:items-center">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-600 ring-1 ring-inset ring-emerald-600/15">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                            <h2
                                id="report-ready-heading"
                                className="text-lg font-bold tracking-tight text-[#16352D] sm:text-xl"
                            >
                                Your report is ready!
                            </h2>
                            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                                We&apos;ve completed your Play Store analysis. Log in to unlock your insights and recommendations.
                            </p>
                        </div>
                    </div>

                    {/* Zone 3: Dedicated Status & Action Slot */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:shrink-0 sm:flex-nowrap sm:justify-end sm:border-t-0 sm:pt-0">
                        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Analysis complete
                        </span>

                        {onLoginClick && (
                            <button
                                type="button"
                                onClick={onLoginClick}
                                className="inline-flex items-center gap-1.5 rounded-md bg-[#16352D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1f493e] sm:text-sm"
                            >
                                <span>Log in</span>
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Entire Report - Blurred */}
            <div className="pointer-events-none select-none overflow-hidden rounded-2xl border border-emerald-100 bg-[#F5FBF8] shadow-sm blur-[5px]">

                {/* Top accent */}
                <div className="h-1.5 bg-linear-to-r from-emerald-500 via-green-400 to-yellow-400" />

                {/* Report Header */}
                <div className="border-b border-emerald-100 bg-white px-5 py-7 sm:px-8 sm:py-9">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                        <div className="flex min-w-0 items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-600 shadow-lg shadow-emerald-600/15 sm:h-[70px] sm:w-[70px]">
                                <Smartphone size={30} className="text-white" />
                            </div>

                            <div className="min-w-0">
                                <p className="mb-1 text-xs font-bold tracking-[0.16em] text-emerald-600 uppercase">
                                    Play Store Analysis
                                </p>

                                <h2 className="truncate text-2xl font-bold tracking-tight text-[#16352D] sm:text-3xl">
                                    {appName}
                                </h2>

                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400 sm:text-sm">
                                    <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-emerald-700">
                                        {appId}
                                    </span>

                                    <span className="flex items-center gap-1">
                                        <Clock3 size={13} />
                                        Analysis completed
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Top statistics */}
                        <div className="grid grid-cols-3 gap-3 lg:w-[390px]">
                            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-100 bg-[#F8FCFA] px-3 py-3">
                                <span className="text-2xl font-bold text-[#16352D]">
                                    {rating}
                                </span>

                                <div className="mt-1 flex items-center gap-0.5">
                                    {[1, 2, 3, 4].map((star) => (
                                        <Star
                                            key={star}
                                            size={12}
                                            className="fill-amber-400 text-amber-400"
                                        />
                                    ))}

                                    <Star size={12} className="text-slate-200" />
                                </div>

                                <span className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                                    {reviewCount} reviews
                                </span>
                            </div>

                            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-100 bg-[#F8FCFA] px-3 py-3">
                                <span className="text-2xl font-bold text-[#16352D]">
                                    {reviewCount}
                                </span>

                                <span className="mt-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase sm:text-xs">
                                    Signals
                                </span>
                            </div>

                            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-100 bg-[#F8FCFA] px-3 py-3">
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                    Mixed
                                </span>

                                <span className="mt-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase sm:text-xs">
                                    Overall
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Report Tabs */}
                <div className="mt-5 rounded-xl border border-emerald-100 bg-white p-2 shadow-sm">
                    <div className="grid grid-cols-2 gap-1 sm:grid-cols-5">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;

                            return (
                                <div
                                    key={tab.label}
                                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-3 text-xs font-semibold sm:text-sm ${tab.active
                                        ? "bg-emerald-600 text-white shadow-sm"
                                        : "text-slate-500"
                                        }`}
                                >
                                    <Icon size={15} />
                                    <span>{tab.label}</span>

                                    {tab.count !== undefined && (
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab.active
                                                ? "bg-white/20 text-white"
                                                : "bg-emerald-100 text-emerald-700"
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

                    {/* Direct Answer */}
                    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 px-5 py-6 sm:px-8">
                        <div className="mb-3 flex items-center gap-2">
                            <Sparkles size={17} className="text-emerald-600" />

                            <span className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase">
                                Direct Answer
                            </span>
                        </div>

                        <p className="text-[15px] leading-8 text-[#24443A] sm:text-lg sm:leading-[2.1rem]">
                            Customer feedback reveals a strong demand for improved
                            performance, a smoother user experience and several
                            missing features. Users consistently mention recurring
                            technical problems alongside opportunities to improve
                            engagement, reliability and overall satisfaction.
                            Positive feedback highlights the app's core experience,
                            while the most critical complaints indicate areas
                            requiring immediate attention.
                        </p>
                    </div>

                    {/* Executive Summary + Ratings */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">

                        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white lg:col-span-3">
                            <SectionHeader
                                icon={BarChart3}
                                title="Executive Summary"
                            />

                            <div className="px-5 py-6 sm:px-6">
                                <p className="text-sm leading-8 text-slate-600 sm:text-base">
                                    Reviewers frequently discuss performance
                                    issues and usability concerns. Several
                                    recurring complaints point towards
                                    improvements in stability, navigation and
                                    feature availability. Users also express
                                    appreciation for the app's core functionality
                                    and ease of use. Overall, the feedback
                                    suggests that addressing recurring friction
                                    points could significantly improve the
                                    customer experience and retention.
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <RatingBreakdown />
                        </div>
                    </div>

                    {/* Themes */}
                    <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">
                        <SectionHeader
                            icon={MessageSquare}
                            title="Top Customer Themes"
                        />

                        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                            {[
                                {
                                    title: "Performance Issues",
                                    description:
                                        "Users report crashes, lag and slow loading.",
                                    count: 142,
                                },
                                {
                                    title: "Feature Requests",
                                    description:
                                        "Customers want additional functionality and improvements.",
                                    count: 96,
                                },
                                {
                                    title: "User Experience",
                                    description:
                                        "Feedback highlights navigation and usability friction.",
                                    count: 83,
                                },
                            ].map((theme) => (
                                <div
                                    key={theme.title}
                                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="text-sm font-semibold text-slate-700">
                                            {theme.title}
                                        </h3>

                                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-700">
                                            {theme.count}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs leading-6 text-slate-500">
                                        {theme.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Opportunities */}
                    <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">
                        <SectionHeader
                            icon={Target}
                            title="Recommended Opportunities"
                        />

                        <div className="space-y-3 p-5">
                            {[
                                "Improve app stability and performance",
                                "Address recurring customer pain points",
                                "Prioritize highly requested features",
                            ].map((opportunity, index) => (
                                <div
                                    key={opportunity}
                                    className="flex items-center gap-3 rounded-xl bg-slate-50 p-4"
                                >
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                                        {index + 1}
                                    </span>

                                    <span className="text-sm text-slate-600">
                                        {opportunity}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Dark Unlock Overlay */}
            <div className="absolute inset-x-0 bottom-0 top-[150px] z-10 flex items-center justify-center px-4 py-8 sm:top-[145px]">
                <div data-login-prompt className="w-full max-w-md rounded-lg border border-white/10 bg-[#14251F] p-7 text-center shadow-2xl shadow-black/30 sm:p-9">

                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-md border border-emerald-400/20 bg-emerald-400/10">
                        <LockKeyhole
                            size={28}
                            className="text-emerald-400"
                        />
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Report generated successfully
                    </span>

                    <h3 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Unlock Your Full Report
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-300">
                        Your analysis of your app is complete. Log in to explore detailed customer
                        insights, pain points, feature opportunities and
                        actionable recommendations.
                    </p>

                    {/* <p className="mt-3 text-sm leading-7 text-slate-300">
                        Your analysis of{" "}
                        <span className="font-semibold text-white">
                            {appName}
                        </span>{" "}
                        is complete. Log in to explore detailed customer
                        insights, pain points, feature opportunities and
                        actionable recommendations.
                    </p> */}

                    <button
                        type="button"
                        onClick={onLoginClick}
                        className="mt-7 inline-flex w-full items-center cursor-pointer justify-center gap-2 rounded-md bg-emerald-500 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98]"
                    >
                        Log in to unlock report
                        <ArrowRight size={17} />
                    </button>

                    <p className="mt-4 text-xs text-slate-400">
                        Your analysis is saved. You won't need to run it again.
                    </p>
                </div>
            </div>
        </div>
    );
}
