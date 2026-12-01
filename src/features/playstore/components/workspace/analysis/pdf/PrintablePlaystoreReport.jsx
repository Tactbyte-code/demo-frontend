
"use client";

const formatDate = (value) => {
    if (!value) return "N/A";

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) return String(value);

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const getFilenameDate = (summary) => {
    const value = summary?.analyzed_at || summary?.created_at;
    const parsed = value ? new Date(value) : new Date();

    if (Number.isNaN(parsed.getTime())) {
        return new Date().toISOString().slice(0, 10);
    }

    // Use the date represented by the timestamp, not the browser's timezone.
    return parsed.toISOString().slice(0, 10);
};

const slugify = (value) =>
    String(value || "app")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

export const getPlaystoreReportFilename = (summary) => {
    const appName = slugify(summary?.app_name || "app");
    const date = getFilenameDate(summary);

    return `${appName}-report-${date}.pdf`;
};

export const printPlaystoreReport = (summary) => {
    if (typeof window === "undefined" || !summary) return;

    const previousTitle = document.title;
    document.title = getPlaystoreReportFilename(summary).replace(/\.pdf$/i, "");

    const restoreTitle = () => {
        document.title = previousTitle;
        window.removeEventListener("afterprint", restoreTitle);
    };

    window.addEventListener("afterprint", restoreTitle);
    window.print();
};

const SectionHeader = ({ number, title, description }) => (
    <div className="mb-5 border-b border-emerald-100 pb-3">
        <div className="mb-1 flex items-center gap-2">
            <span className="rounded bg-emerald-100 px-2 py-1 text-[9px] font-bold text-emerald-800">
                {number}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                App Intelligence Report
            </span>
        </div>

        <h2 className="text-xl font-bold text-slate-900">{title}</h2>

        {description && (
            <p className="mt-1 text-[10px] leading-5 text-slate-500">
                {description}
            </p>
        )}
    </div>
);

const Card = ({ title, children, className = "" }) => (
    <div className={`rounded-lg border border-slate-200 bg-white p-3 ${className}`}>
        {title && (
            <h3 className="mb-2 text-[10px] font-bold text-slate-900">
                {title}
            </h3>
        )}
        {children}
    </div>
);

const Field = ({ label, value }) => {
    if (value === undefined || value === null || value === "") return null;

    const displayValue =
        typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);

    return (
        <div className="mt-2">
            <p className="mb-0.5 text-[8px] font-bold uppercase tracking-wider text-slate-400">
                {label}
            </p>
            <p className="whitespace-pre-line break-words text-[9px] leading-[1.6] text-slate-600">
                {displayValue}
            </p>
        </div>
    );
};

const BulletList = ({ title, items = [], color = "emerald" }) => {
    if (!items.length) return null;

    const bulletColors = {
        emerald: "bg-emerald-500",
        blue: "bg-blue-500",
        rose: "bg-rose-500",
    };

    return (
        <Card title={title} className="mb-3">
            <div className="space-y-1.5">
                {items.map((item, index) => (
                    <div key={index} className="flex items-start gap-2">
                        <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${bulletColors[color]}`} />
                        <p className="break-words text-[9px] leading-[1.6] text-slate-600">
                            {item}
                        </p>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const Metric = ({ label, value, description }) => (
    <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
        <p className="text-[8px] font-bold uppercase tracking-wider text-emerald-700">
            {label}
        </p>
        <p className="mt-1 text-lg font-bold text-slate-900">
            {value ?? "N/A"}
        </p>
        {description && (
            <p className="mt-0.5 text-[8px] text-slate-500">
                {description}
            </p>
        )}
    </div>
);

const SentimentBadge = ({ value }) => {
    if (!value) return null;

    const styles = {
        positive: "bg-emerald-100 text-emerald-800",
        negative: "bg-rose-100 text-rose-800",
        mixed: "bg-amber-100 text-amber-800",
        neutral: "bg-slate-100 text-slate-700",
    };

    return (
        <span className={`shrink-0 rounded-full px-2 py-1 text-[8px] font-bold capitalize ${styles[String(value).toLowerCase()] || styles.neutral}`}>
            {value}
        </span>
    );
};

const PainPoint = ({ pain, index }) => {
    const actions = pain?.system_actions || [];
    const suggestions = pain?.user_suggested_solutions || [];

    return (
        <div className="pain-point mt-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
            <div className="flex items-start justify-between gap-2">
                <h4 className="text-[10px] font-bold leading-[1.5] text-slate-800">
                    {index + 1}. {pain.issue}
                </h4>

                <div className="flex shrink-0 flex-col items-end gap-1">
                    {pain.severity && (
                        <span className={`rounded px-2 py-1 text-[8px] font-bold ${String(pain.severity).toLowerCase() === "high"
                                ? "bg-rose-100 text-rose-700"
                                : String(pain.severity).toLowerCase() === "medium"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-slate-100 text-slate-600"
                            }`}>
                            {pain.severity}
                        </span>
                    )}
                    <SentimentBadge value={pain.sentiment} />
                </div>
            </div>

            <Field label="Impact" value={pain.impact} />

            {pain.example_quote && (
                <div className="my-2 rounded border-l-2 border-emerald-400 bg-white px-3 py-2">
                    <p className="text-[8px] font-bold uppercase tracking-wider text-emerald-700">
                        User Voice
                    </p>
                    <p className="mt-1 whitespace-pre-line text-[9px] italic leading-[1.6] text-slate-600">
                        “{pain.example_quote}”
                    </p>
                </div>
            )}

            {actions.length > 0 && (
                <div className="mt-3">
                    <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-emerald-800">
                        Recommended System Actions
                    </p>

                    <div className="space-y-2">
                        {actions.map((action, actionIndex) => (
                            <div key={actionIndex} className="system-action rounded-md border border-emerald-100 bg-emerald-50/60 p-3">
                                <p className="text-[9px] font-bold leading-[1.6] text-slate-800">
                                    {action.action || `Recommended action ${actionIndex + 1}`}
                                </p>

                                <Field label="How to implement" value={action.how} />
                                <Field label="Why this matters" value={action.why} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {suggestions.length > 0 && (
                <div className="mt-3 rounded-md border border-blue-100 bg-blue-50/50 p-3">
                    <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-blue-800">
                        User Suggested Solutions
                    </p>

                    <div className="space-y-1.5">
                        {suggestions.map((suggestion, suggestionIndex) => (
                            <div key={suggestionIndex} className="flex items-start gap-2">
                                <span className="text-blue-600">•</span>
                                <p className="text-[9px] leading-[1.6] text-slate-600">
                                    {suggestion}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const ThemeCard = ({ theme, index }) => (
    <div className="theme-card mb-4 rounded-lg border border-slate-200 p-3">
        <div className="flex items-start justify-between gap-3">
            <div>
                <p className="text-[8px] font-bold uppercase tracking-wider text-emerald-700">
                    Theme {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 text-[12px] font-bold text-slate-900">
                    {theme.title}
                </h3>
            </div>

            <SentimentBadge value={theme.sentiment} />
        </div>

        <p className="mt-2 whitespace-pre-line text-[9px] leading-[1.65] text-slate-600">
            {theme.summary}
        </p>

        <div className="my-2 flex flex-wrap gap-2">
            <span className="rounded bg-slate-100 px-2 py-1 text-[8px] text-slate-600">
                {theme.signal_count ?? 0} signals
            </span>
            <span className="rounded bg-slate-100 px-2 py-1 text-[8px] text-slate-600">
                Relevance: {theme.relevance_score ?? "N/A"}
            </span>
        </div>

        {(theme.pain_points || []).length > 0 && (
            <div className="mt-3">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-700">
                    Identified Pain Points
                </p>

                {theme.pain_points.map((pain, painIndex) => (
                    <PainPoint
                        key={pain.id || painIndex}
                        pain={pain}
                        index={painIndex}
                    />
                ))}
            </div>
        )}

        {(theme.system_actions || []).length > 0 && (
            <div className="mt-3">
                <p className="mb-2 text-[9px] font-bold uppercase tracking-wider text-emerald-800">
                    Recommended System Actions
                </p>
                {theme.system_actions.map((action, actionIndex) => (
                    <div key={actionIndex} className="system-action mb-2 rounded-md border border-emerald-100 bg-emerald-50/60 p-3">
                        <p className="text-[9px] font-bold text-slate-800">
                            {action.action}
                        </p>
                        <Field label="How to implement" value={action.how} />
                        <Field label="Why this matters" value={action.why} />
                    </div>
                ))}
            </div>
        )}
    </div>
);

const NextStepCard = ({ step, index }) => (
    <div className="next-step-card mb-3 rounded-lg border border-slate-200 p-3">
        <div className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-[10px] font-bold text-emerald-800">
                {step.priority ?? index + 1}
            </span>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[10px] font-bold leading-[1.5] text-slate-900">
                        {step.step}
                    </h3>

                    <span className={`rounded px-2 py-0.5 text-[8px] font-bold ${step.quick_win
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                        {step.quick_win ? "Quick win" : "Planned improvement"}
                    </span>
                </div>

                <Field label="Rationale" value={step.rationale} />
                <Field label="Implementation" value={step.how} />
                <Field label="Expected impact" value={step.impact} />
                <Field label="Estimated effort" value={step.effort} />
                <Field label="Review source" value={step.review_source} />
            </div>
        </div>
    </div>
);

const ReviewCard = ({ review }) => {
    const rating = Math.max(0, Math.min(5, Number(review.score) || 0));

    return (
        <div className="review-card break-inside-avoid rounded-lg border border-slate-200 p-2.5">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="break-words text-[9px] font-bold text-slate-900">
                        {review.username || "Anonymous"}
                    </p>
                    <p className="mt-0.5 text-[8px] text-slate-400">
                        {formatDate(review.review_created)}
                    </p>
                </div>

                <div className="shrink-0 text-right">
                    <p className="text-[9px] font-bold text-amber-600">
                        {"★".repeat(rating)}
                        <span className="ml-1 text-slate-600">
                            {rating}/5
                        </span>
                    </p>
                    <p className="text-[7px] text-slate-400">
                        {Number(review.thumbs_up || 0).toLocaleString()} helpful
                    </p>
                </div>
            </div>

            {review.content && (
                <p className="mt-2 whitespace-pre-line break-words text-[8px] leading-[1.55] text-slate-600">
                    {review.content}
                </p>
            )}

            {review.reply_content && (
                <div className="mt-2 rounded bg-emerald-50 p-2">
                    <p className="mb-1 text-[7px] font-bold uppercase tracking-wider text-emerald-800">
                        Developer Response
                    </p>
                    <p className="whitespace-pre-line break-words text-[8px] leading-[1.5] text-slate-600">
                        {review.reply_content}
                    </p>
                </div>
            )}
        </div>
    );
};

export default function PrintablePlaystoreReport({
    summary,
    reviews = [],
    queryId,
}) {
    if (!summary) return null;

    const themes = summary.themes || [];
    const nextSteps = summary.actionable_next_steps || [];
    const signals = summary.market_signals || {};
    const meta = summary.meta || {};
    const breakdown = summary.rating_breakdown || {};
    const allReviews = Array.isArray(reviews) ? reviews : [];

    const totalRatings = Object.values(breakdown).reduce(
        (total, count) => total + Number(count || 0),
        0
    );

    const expectedReviews = Number(meta.total_reviews || 0);
    const averageRating = summary.average_rating ?? meta.average_rating ?? "N/A";

    return (
        <>
            <div className="print-report hidden bg-white text-slate-800">
                <div className="print-report-inner mx-auto w-full max-w-[190mm] px-3 py-4 text-[9px] leading-relaxed">

                    {/* COVER */}
                    <section className="cover-page flex min-h-[270mm] flex-col justify-between">
                        <div>
                            <div className="mb-9 flex items-center justify-between border-b border-emerald-100 pb-4">
                                <div>
                                    <p className="text-base font-extrabold text-slate-900">
                                        ProblemPulse
                                    </p>
                                    <p className="text-[8px] uppercase tracking-[0.18em] text-slate-400">
                                        AI-powered market intelligence
                                    </p>
                                </div>

                                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[8px] font-bold text-emerald-700">
                                    PLAY STORE ANALYSIS
                                </span>
                            </div>

                            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                                App Intelligence Report
                            </p>

                            <h1 className="text-3xl font-extrabold leading-tight text-slate-950">
                                {summary.app_name || "Application Report"}
                            </h1>

                            <p className="mt-2 text-[10px] text-slate-500">
                                Google Play Store application analysis
                            </p>

                            <div className="my-6 grid grid-cols-2 gap-3">
                                <Card title="Application ID">
                                    <p className="break-all text-[9px] text-slate-600">
                                        {summary.app_id || "N/A"}
                                    </p>
                                </Card>

                                <Card title="Analysis Date">
                                    <p className="text-[9px] text-slate-600">
                                        {formatDate(summary.analyzed_at || summary.created_at)}
                                    </p>
                                </Card>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Metric label="Average Rating" value={averageRating} description="Out of 5.0 stars" />
                                <Metric label="Total Signals" value={summary.total_signals ?? "N/A"} description="Identified across app reviews" />
                                <Metric label="Total Reviews" value={expectedReviews || allReviews.length} description="Reviews analyzed" />
                                <Metric label="Overall Sentiment" value={summary.overall_sentiment || "N/A"} />
                            </div>
                        </div>

                        <div className="border-t border-emerald-100 pt-4">
                            <p className="text-[9px] leading-[1.7] text-slate-500">
                                This report presents insights derived from Google Play Store user reviews,
                                highlighting customer sentiment, recurring themes, product opportunities,
                                and recommended actions.
                            </p>

                            <p className="mt-2 break-all text-[8px] text-slate-400">
                                Report reference: {queryId || summary.query_id || "N/A"}
                            </p>

                            <p className="mt-1 text-[8px] text-slate-400">
                                Generated by ProblemPulse · {formatDate(new Date())}
                            </p>
                        </div>
                    </section>

                    {/* 01 - EXECUTIVE OVERVIEW */}
                    <section className="print-section">
                        <SectionHeader number="01" title="Executive Overview" description="A concise view of what users are saying and what it means for the product." />

                        <Card title="Key Takeaway" className="mb-3 border-emerald-200 bg-emerald-50/60">
                            <p className="whitespace-pre-line text-[9px] leading-[1.75] text-slate-700">
                                {summary.direct_answer || "No key takeaway available."}
                            </p>
                        </Card>

                        <Card title="Executive Summary" className="mb-3">
                            <p className="whitespace-pre-line text-[9px] leading-[1.75] text-slate-600">
                                {summary.executive_summary || "No executive summary available."}
                            </p>
                        </Card>

                        <Card title="Dataset Information">
                            <Field label="Total reviews analyzed" value={meta.total_reviews} />
                            <Field label="Average rating" value={meta.average_rating || averageRating} />
                            <Field label="Analysis model" value={meta.model} />
                            <Field label="Confidence" value={meta.confidence} />
                            <Field label="Data caveats" value={meta.caveats} />
                            <Field label="Query ID" value={summary.query_id} />
                            <Field label="Summary ID" value={summary.id} />
                            <Field label="Created at" value={summary.created_at} />
                            <Field label="Updated at" value={summary.updated_at} />
                        </Card>
                    </section>

                    {/* 02 - RATINGS */}
                    <section className="print-section">
                        <SectionHeader number="02" title="Rating Breakdown" description="Distribution of ratings across the analyzed application reviews." />

                        <Card title="Rating Distribution">
                            <div className="space-y-3">
                                {[5, 4, 3, 2, 1].map((rating) => {
                                    const count = Number(breakdown[String(rating)] || 0);
                                    const percentage = totalRatings ? (count / totalRatings) * 100 : 0;

                                    return (
                                        <div key={rating}>
                                            <div className="mb-1 flex justify-between text-[9px]">
                                                <span className="font-semibold text-slate-700">
                                                    {rating} Star{rating === 1 ? "" : "s"}
                                                </span>
                                                <span className="text-slate-500">
                                                    {count.toLocaleString()} ({percentage.toFixed(1)}%)
                                                </span>
                                            </div>

                                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${percentage}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <p className="mt-4 text-[8px] text-slate-400">
                                Total ratings represented: {totalRatings.toLocaleString()}
                            </p>
                        </Card>
                    </section>

                    {/* 03 - THEMES */}
                    <section className="print-section">
                        <SectionHeader number="03" title="Review Themes" description="Recurring topics, user pain points, recommended system actions, and product opportunities." />

                        {themes.length > 0 ? (
                            themes.map((theme, index) => (
                                <ThemeCard key={theme.id || index} theme={theme} index={index} />
                            ))
                        ) : (
                            <Card>
                                <p className="text-[9px] text-slate-500">No review themes are available.</p>
                            </Card>
                        )}
                    </section>

                    {/* 04 - NEXT STEPS */}
                    <section className="print-section">
                        <SectionHeader number="04" title="Recommended Next Steps" description="Prioritized actions to improve the application experience and address user needs." />

                        {nextSteps.length > 0 ? (
                            nextSteps.map((step, index) => (
                                <NextStepCard key={index} step={step} index={index} />
                            ))
                        ) : (
                            <Card>
                                <p className="text-[9px] text-slate-500">No actionable next steps are available.</p>
                            </Card>
                        )}
                    </section>

                    {/* 05 - MARKET SIGNALS */}
                    <section className="print-section">
                        <SectionHeader number="05" title="Market Signals" description="Product feedback patterns that reveal what users value, request, and struggle with." />

                        <BulletList title="Features Users Appreciate" items={signals.features_praised || []} color="emerald" />
                        <BulletList title="Features Users Are Requesting" items={signals.features_requested || []} color="blue" />
                        <BulletList title="Reported Bugs and Issues" items={signals.bugs_reported || []} color="rose" />
                        <BulletList title="Competitor Mentions" items={signals.competitor_mentions || []} color="blue" />
                    </section>

                    {/* 06 - REVIEWS */}
                    <section className="print-section">
                        <SectionHeader number="06" title="Analyzed User Reviews" description={`${allReviews.length.toLocaleString()} review records supplied to this PDF.`} />

                        {expectedReviews > allReviews.length && (
                            <div className="mb-3 rounded border border-amber-200 bg-amber-50 p-2 text-[8px] text-amber-800">
                                This PDF currently contains {allReviews.length.toLocaleString()} reviews
                                out of {expectedReviews.toLocaleString()} analyzed reviews.
                                Fetch all review pages before exporting if you intend to include the complete dataset.
                            </div>
                        )}

                        {allReviews.length > 0 ? (
                            <div className="review-grid grid grid-cols-2 gap-2">
                                {allReviews.map((review, index) => (
                                    <ReviewCard key={review.id || index} review={review} />
                                ))}
                            </div>
                        ) : (
                            <Card>
                                <p className="text-[9px] text-slate-500">No review records were supplied for this report.</p>
                            </Card>
                        )}
                    </section>

                    <footer className="report-footer mt-6 border-t border-emerald-100 pt-3">
                        <div className="flex items-center justify-between">
                            <p className="text-[9px] font-bold text-slate-800">ProblemPulse</p>
                            <p className="text-[8px] text-slate-400">Play Store App Intelligence Report</p>
                        </div>
                        <p className="mt-1 text-[8px] text-slate-400">
                            Generated on {formatDate(new Date())}
                        </p>
                    </footer>
                </div>
            </div>

            <style jsx global>{`
                @page {
                    size: A4 portrait;
                    margin: 0;
                }

                @media print {
                    html,
                    body {
                        width: 210mm !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    .print-report,
                    .print-report * {
                        visibility: visible !important;
                    }

                    .print-report {
                        display: block !important;
                        position: absolute !important;
                        inset: 0 auto auto 0 !important;
                        width: 210mm !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        color: #1e293b !important;
                    }

                    .print-report-inner {
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 12mm 15mm !important;
                        box-sizing: border-box !important;
                    }

                    .cover-page {
                        min-height: 273mm !important;
                        height: 273mm !important;
                        break-after: page !important;
                        page-break-after: always !important;
                    }

                    .print-section {
                        break-before: page !important;
                        page-break-before: always !important;
                    }

                    .pain-point,
                    .system-action,
                    .next-step-card,
                    .review-card {
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                    }

                    .theme-card {
                        break-inside: auto !important;
                        page-break-inside: auto !important;
                    }

                    .review-grid {
                        display: grid !important;
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                        align-items: start !important;
                        gap: 2mm !important;
                    }

                    .review-card {
                        min-width: 0 !important;
                        padding: 2.5mm !important;
                    }

                    .print-report footer {
                        break-inside: avoid !important;
                    }
                }
            `}</style>
        </>
    );
}
