"use client";

import { useEffect } from "react";
import {
    Coins,
    RefreshCw,
    Plus,
} from "lucide-react";
import { useCreditStore } from "@/store/useCreditStore";

export default function WorkspaceCreditCard({ onTopUp, collapsed = false }) {
    const credits = useCreditStore((state) => state.credits);
    const loadingCredits = useCreditStore((state) => state.loadingCredits);
    const hasFetched = useCreditStore((state) => state.hasFetched);
    const getCredits = useCreditStore((state) => state.getCredits);

    useEffect(() => {
        getCredits();
    }, [getCredits]);

    const displayedCredits =
        loadingCredits && !hasFetched
            ? "..."
            : credits.toLocaleString("en-IN");

    if (collapsed) {
        return (
            <div className="flex flex-col items-center gap-2">
                <div
                    title={`${credits.toLocaleString("en-IN")} credits`}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/20 bg-amber-400 text-black"
                >
                    <Coins size={20} />
                </div>
            </div>
        );
    }

    return (
        <div className="relative overflow-hidden rounded-lg border border-amber-300/20 bg-gradient-to-br from-[#49300D] via-[#38280F] to-[#30210D] px-3 py-2.5">
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-5 -top-7 h-20 w-20 rounded-full bg-amber-400/15 blur-2xl" />

            {/* Balance and refresh */}
            <div className="relative flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-300/20 bg-amber-400/10">
                        <Coins size={17} className="text-amber-300" />
                    </div>

                    <div className="min-w-0">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-amber-200/70">
                            Credit Balance
                        </p>

                        <div className="mt-0.5 flex items-baseline gap-1.5">
                            <span className="truncate text-lg font-bold leading-none tracking-tight text-white">
                                {displayedCredits}
                            </span>

                            <span className="text-[10px] font-medium text-amber-200/70">
                                credits
                            </span>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => getCredits(true)}
                    disabled={loadingCredits}
                    title="Refresh credits"
                    aria-label="Refresh credits"
                    className="shrink-0 rounded-md p-1.5 text-amber-200/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                    <RefreshCw
                        size={13}
                        className={loadingCredits ? "animate-spin" : ""}
                    />
                </button>
            </div>

            {/* Top Up */}
            <button
                type="button"
                onClick={onTopUp}
                className="relative mt-2.5 flex h-8 w-full items-center justify-center gap-2 rounded-sm bg-amber-400 px-3 text-[11px] font-semibold text-[#30200A] transition-colors hover:bg-amber-300 active:scale-[0.98]"
            >
                <Plus size={13} strokeWidth={2.5} />
                Top Up Credits
            </button>
        </div>
    );
}
