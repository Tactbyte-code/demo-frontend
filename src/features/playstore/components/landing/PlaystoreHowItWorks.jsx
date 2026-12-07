"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useInView,
    useReducedMotion,
} from "framer-motion";
import {
    AlertTriangle,
    BrainCircuit,
    Check,
    Link2,
    Pause,
    Play,
    Smartphone,
    Star,
    TrendingUp,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

const STEP_DURATION_MS = 6500;

const steps = [
    {
        id: "add",
        label: "Add your app",
        title: "Paste a Play Store link",
        description:
            "Drop in any Google Play URL. We find the app and collect its public reviews, so there is nothing to export or upload.",
        icon: Smartphone,
    },
    {
        id: "analyze",
        label: "AI reads the reviews",
        title: "Thousands of reviews, grouped by theme",
        description:
            "Every review is scored for sentiment and sorted into recurring complaints, feature requests and praise.",
        icon: BrainCircuit,
    },
    {
        id: "insights",
        label: "Get your report",
        title: "See what to fix first",
        description:
            "A ranked report shows your strengths, weak spots and the changes users are asking for most, ordered by impact.",
        icon: TrendingUp,
    },
];

/* -------------------------------------------------------------------------- */
/*  Shared bits                                                               */
/* -------------------------------------------------------------------------- */

const ease = [0.22, 1, 0.36, 1];

const cardMotion = {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.26, ease },
};

function PreviewCard({ children, label }) {
    return (
        <motion.div
            {...cardMotion}
            role="img"
            aria-label={label}
            className="w-full max-w-[400px] rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_20px_50px_-24px_rgba(20,43,27,0.25)]"
        >
            {children}
        </motion.div>
    );
}

/** Drives the autoplay progress bar. Remounted per step via `key`. */
function StepProgress({ running, onComplete }) {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!running) return;

        const tick = 50;

        const id = window.setInterval(
            () => setProgress((p) => Math.min(p + tick / STEP_DURATION_MS, 1)),
            tick
        );

        return () => window.clearInterval(id);
    }, [running]);

    useEffect(() => {
        if (progress >= 1) onComplete();
    }, [progress, onComplete]);

    return (
        <div
            aria-hidden
            className="absolute inset-x-5 bottom-0 h-0.5 overflow-hidden rounded-full bg-[var(--line)]"
        >
            <div
                className="h-full origin-left bg-[var(--brand)]"
                style={{ transform: `scaleX(${progress})` }}
            />
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Previews                                                                  */
/* -------------------------------------------------------------------------- */

function AppPreview() {
    return (
        <PreviewCard label="Preview of a Play Store app being added from its URL">
            <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] ring-1 ring-[var(--line)]">
                    <Smartphone className="h-5 w-5 text-[var(--brand)]" />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ink)]">
                        FocusFlow Tasks
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                        Productivity on Google Play
                    </p>
                </div>

                <div className="flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand)]">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    4.2
                </div>
            </div>

            <div className="mt-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                <div className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" />

                    <span className="truncate font-mono text-xs text-[var(--muted)]">
                        play.google.com/store/apps/details?id=com.focusflow
                    </span>

                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                            delay: 0.55,
                            type: "spring",
                            stiffness: 420,
                            damping: 20,
                        }}
                        className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-white"
                    >
                        <Check className="h-3 w-3" />
                    </motion.span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
                    <motion.div
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full bg-[var(--brand)]"
                    />
                </div>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-2.5">
                {[
                    ["Reviews", "12.4K"],
                    ["Avg. rating", "4.2"],
                    ["Version", "4.8.2"],
                ].map(([label, value]) => (
                    <div
                        key={label}
                        className="rounded-xl bg-[var(--surface)] px-3 py-2.5"
                    >
                        <dt className="text-xs text-[var(--muted)]">
                            {label}
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--ink)]">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>

            <div className="mt-4 flex items-center gap-2 border-t border-[var(--line)] pt-3.5 text-xs text-[var(--muted)]">
                <Check className="h-3.5 w-3.5 text-[var(--brand)]" />
                App found. Ready to analyze.
            </div>
        </PreviewCard>
    );
}

function AnalysisPreview() {
    const sentiment = [
        { label: "Positive", value: 58, bar: "bg-[var(--brand)]" },
        { label: "Neutral", value: 17, bar: "bg-[#B7C4BB]" },
        { label: "Negative", value: 25, bar: "bg-[var(--alert)]" },
    ];

    const themes = [
        { label: "Slow startup", count: 412, width: 100, tone: "bg-[var(--alert)]" },
        { label: "Login crashes", count: 218, width: 53, tone: "bg-[var(--alert)]" },
        { label: "Offline sync requests", count: 164, width: 40, tone: "bg-[var(--sky)]" },
        { label: "Clean design", count: 301, width: 73, tone: "bg-[var(--brand)]" },
    ];

    return (
        <PreviewCard label="Preview of review sentiment and recurring themes">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                        Review analysis
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                        12,400 reviews, last 12 months
                    </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-medium text-[var(--brand)]">
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand)] opacity-60 motion-reduce:hidden" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand)]" />
                    </span>
                    Analyzing
                </span>
            </div>

            {/* Sentiment split */}
            <div className="mt-5">
                <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
                    {sentiment.map((s, i) => (
                        <motion.div
                            key={s.label}
                            initial={{ width: 0 }}
                            animate={{ width: `${s.value}%` }}
                            transition={{
                                duration: 0.7,
                                delay: i * 0.1,
                                ease,
                            }}
                            className={`h-full ${s.bar}`}
                        />
                    ))}
                </div>

                <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                    {sentiment.map((s) => (
                        <li key={s.label} className="flex items-center gap-1.5">
                            <span className={`h-2 w-2 rounded-full ${s.bar}`} />
                            {s.label}
                            <span className="font-semibold tabular-nums text-[var(--ink)]">
                                {s.value}%
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Themes */}
            <ul className="mt-5 space-y-3.5">
                {themes.map((t, i) => (
                    <li key={t.label}>
                        <div className="flex items-baseline justify-between text-xs">
                            <span className="font-medium text-[var(--ink)]">
                                {t.label}
                            </span>
                            <span className="tabular-nums text-[var(--muted)]">
                                {t.count} mentions
                            </span>
                        </div>

                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${t.width}%` }}
                                transition={{
                                    duration: 0.6,
                                    delay: 0.25 + i * 0.08,
                                    ease,
                                }}
                                className={`h-full rounded-full ${t.tone}`}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </PreviewCard>
    );
}

function InsightsPreview() {
    const items = [
        {
            label: "Crash on login screen",
            meta: "218 mentions",
            tag: "Bug",
            tone: "text-[var(--alert)] bg-[var(--alert-soft)]",
        },
        {
            label: "Offline mode and sync",
            meta: "164 requests",
            tag: "Request",
            tone: "text-[var(--sky)] bg-[var(--sky-soft)]",
        },
        {
            label: "Clean UI and dark theme",
            meta: "78% positive",
            tag: "Strength",
            tone: "text-[var(--brand)] bg-[var(--brand-soft)]",
        },
    ];

    return (
        <PreviewCard label="Preview of a prioritized insight report">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                        Insight report
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                        Ordered by user impact
                    </p>
                </div>
            </div>

            <div className="mt-4 rounded-xl border border-[var(--alert-line)] bg-[var(--alert-soft)] p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--alert)]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Fix first
                </p>

                <p className="mt-2 text-base font-semibold leading-snug text-[var(--ink)]">
                    Slow startup after the latest update
                </p>

                <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                    Mentioned in{" "}
                    <span className="font-semibold text-[var(--ink)]">
                        34%
                    </span>{" "}
                    of recent 1 and 2 star reviews.
                </p>
            </div>

            <ul className="mt-4 divide-y divide-[var(--line)]">
                {items.map((item, i) => (
                    <motion.li
                        key={item.label}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.08, ease }}
                        className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-xs font-semibold tabular-nums text-[var(--muted)]">
                            {i + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[var(--ink)]">
                                {item.label}
                            </p>
                            <p className="text-xs text-[var(--muted)]">
                                {item.meta}
                            </p>
                        </div>

                        <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${item.tone}`}
                        >
                            {item.tag}
                        </span>
                    </motion.li>
                ))}
            </ul>
        </PreviewCard>
    );
}

const previews = [AppPreview, AnalysisPreview, InsightsPreview];

/* -------------------------------------------------------------------------- */
/*  Section                                                                   */
/* -------------------------------------------------------------------------- */

const tokens = {
    "--brand": "#188038",
    "--brand-soft": "#E8F5EC",
    "--ink": "#142B1B",
    "--muted": "#5B7063",
    "--line": "#DCE9E0",
    "--surface": "#F4F9F5",
    "--alert": "#B4432F",
    "--alert-soft": "#FBF0ED",
    "--alert-line": "#F0D5CE",
    "--sky": "#1F6FA8",
    "--sky-soft": "#EAF3FA",
};

export default function PlaystoreHowItWorks() {
    const [activeStep, setActiveStep] = useState(0);
    const [autoplay, setAutoplay] = useState(true);
    const [hovering, setHovering] = useState(false);

    const sectionRef = useRef(null);
    const tabRefs = useRef([]);

    const inView = useInView(sectionRef, { amount: 0.4 });
    const reduceMotion = useReducedMotion();

    const canAutoplay = autoplay && !reduceMotion;
    const running = canAutoplay && inView && !hovering;

    const active = steps[activeStep];
    const ActivePreview = previews[activeStep];

    const advance = useCallback(
        () => setActiveStep((s) => (s + 1) % steps.length),
        []
    );

    const selectStep = (index, focus = false) => {
        setActiveStep(index);
        setAutoplay(false);

        // The user took control
        if (focus) tabRefs.current[index]?.focus();
    };

    const onKeyDown = (e) => {
        const last = steps.length - 1;
        let next = null;

        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
            next = activeStep === last ? 0 : activeStep + 1;
        }

        if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
            next = activeStep === 0 ? last : activeStep - 1;
        }

        if (e.key === "Home") next = 0;
        if (e.key === "End") next = last;

        if (next !== null) {
            e.preventDefault();
            selectStep(next, true);
        }
    };

    return (
        <MotionConfig reducedMotion="user">
            <section
                ref={sectionRef}
                style={tokens}
                aria-labelledby="playstore-how-heading"
                className="relative overflow-hidden bg-[var(--surface)] px-5 py-20 sm:px-8 lg:pb-28"
            >
                <div className="relative mx-auto max-w-6xl">
                    {/* Heading */}
                    <div className="mx-auto max-w-2xl text-center">
                        <h2
                            id="playstore-how-heading"
                            className="text-balance text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-[44px] lg:leading-[1.12]"
                        >
                            From app reviews to a clear to-do list
                        </h2>

                        <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-7 text-[var(--muted)]">
                            Stop scrolling through thousands of Play Store
                            reviews. Paste a link and see what users love, what
                            frustrates them and what to build next.
                        </p>
                    </div>

                    <div className="mt-14 grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
                        {/* Steps */}
                        <div>
                            <div
                                role="tablist"
                                aria-label="How it works"
                                aria-orientation="vertical"
                                onKeyDown={onKeyDown}
                                className="relative space-y-2"
                            >
                                {steps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isActive = activeStep === index;
                                    const isDone = index < activeStep;

                                    return (
                                        <button
                                            key={step.id}
                                            ref={(el) => {
                                                tabRefs.current[index] = el;
                                            }}
                                            id={`playstore-tab-${step.id}`}
                                            role="tab"
                                            type="button"
                                            aria-selected={isActive}
                                            aria-controls="playstore-stage"
                                            tabIndex={isActive ? 0 : -1}
                                            onClick={() => selectStep(index)}
                                            className={`group relative w-full cursor-pointer rounded-2xl border p-5 pb-6 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] ${isActive
                                                    ? "border-[var(--line)] bg-white shadow-[0_12px_32px_-18px_rgba(20,43,27,0.28)]"
                                                    : "border-transparent hover:bg-white/70"
                                                }`}
                                        >
                                            <div className="flex items-start gap-4">
                                                <div
                                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${isActive
                                                            ? "bg-[var(--brand)] text-white"
                                                            : isDone
                                                                ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                                                                : "bg-white text-[var(--muted)] ring-1 ring-[var(--line)] group-hover:text-[var(--brand)]"
                                                        }`}
                                                >
                                                    {isDone ? (
                                                        <Check className="h-5 w-5" />
                                                    ) : (
                                                        <Icon className="h-5 w-5" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p
                                                        className={`text-xs font-medium ${isActive
                                                                ? "text-[var(--brand)]"
                                                                : "text-[var(--muted)]"
                                                            }`}
                                                    >
                                                        Step {index + 1} of {steps.length}
                                                    </p>

                                                    <h3 className="mt-0.5 text-lg font-semibold text-[var(--ink)]">
                                                        {step.label}
                                                    </h3>

                                                    <div
                                                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isActive
                                                                ? "grid-rows-[1fr] opacity-100"
                                                                : "grid-rows-[0fr] opacity-0"
                                                            }`}
                                                    >
                                                        <p className="overflow-hidden text-sm leading-6 text-[var(--muted)]">
                                                            <span className="mt-2 block">
                                                                {step.description}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {isActive && canAutoplay && (
                                                <StepProgress
                                                    key={`${activeStep}-${autoplay}`}
                                                    running={running}
                                                    onComplete={advance}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-4 flex items-center gap-3 px-5 text-xs text-[var(--muted)]">
                                {reduceMotion ? (
                                    <span>Select a step to preview it.</span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setAutoplay((a) => !a)}
                                        aria-pressed={autoplay}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md py-1 font-medium text-[var(--ink)] hover:text-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                                    >
                                        {autoplay ? (
                                            <Pause className="h-3.5 w-3.5" />
                                        ) : (
                                            <Play className="h-3.5 w-3.5" />
                                        )}

                                        {autoplay ? "Pause tour" : "Play tour"}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Stage */}
                        <div
                            id="playstore-stage"
                            role="tabpanel"
                            aria-labelledby={`playstore-tab-${active.id}`}
                            onMouseEnter={() => setHovering(true)}
                            onMouseLeave={() => setHovering(false)}
                            className="relative flex min-h-[520px] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-9"
                            style={{
                                backgroundImage:
                                    "radial-gradient(#D5E6DA 1px, transparent 1px)",
                                backgroundSize: "20px 20px",
                            }}
                        >
                            <div
                                aria-hidden
                                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.9),transparent_72%)]"
                            />

                            <div className="relative z-10 mb-6">
                                <p className="text-xs font-medium text-[var(--brand)]">
                                    {active.label}
                                </p>

                                <p
                                    className="mt-1 text-sm font-semibold text-[var(--ink)]"
                                    aria-live="polite"
                                >
                                    {active.title}
                                </p>
                            </div>

                            <div className="relative z-10 flex flex-1 items-center justify-center">
                                <AnimatePresence mode="wait">
                                    <ActivePreview key={activeStep} />
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* Reassurance strip */}
                    <ul className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[var(--line)] pt-8 text-sm text-[var(--muted)]">
                        {[
                            "No spreadsheets or exports",
                            "Works from a single URL",
                            "Findings ranked by impact",
                        ].map((item) => (
                            <li
                                key={item}
                                className="flex items-center gap-2"
                            >
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand)]">
                                    <Check className="h-3 w-3" />
                                </span>

                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </MotionConfig>
    );
}
