"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    Coins,
    ArrowUpRight,
    ArrowDownRight,
    TrendingUp,
    Activity,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    Plus,
    Smartphone,
    MessageCircle,
    Lightbulb,
    CalendarDays,
    ReceiptText,
    X,
} from "lucide-react";
import { useGetCreditTransactions } from "@/features/credit/hooks/useGetCreditTransactions";
import { useCreditStore } from "@/store/useCreditStore";

const CreditUsagePage = () => {
    const [featureFilter, setFeatureFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const pageSize = 8;

    // Credit balance
    const {
        credits,
        loadingCredits,
        hasFetched,
        getCredits,
    } = useCreditStore();

    useEffect(() => {
        if (!hasFetched) {
            getCredits(true);
        }
    }, [hasFetched, getCredits]);

    // Transaction history
    const {
        data,
        isLoading,
        isFetching,
        isError,
        error,
    } = useGetCreditTransactions({
        page,
        page_size: pageSize,
        feature: featureFilter === "ALL" ? undefined : featureFilter,
        transaction_type: typeFilter === "ALL" ? undefined : typeFilter,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        search,
    });

    const transactions = data?.transactions || [];
    const totalTransactions = data?.total || 0;
    const totalPages = Math.max(data?.total_pages || 0, 1);

    const getFeatureLabel = (feature) => {
        const labels = {
            PLAYSTORE: "Play Store",
            REDDIT: "Reddit",
            VALIDATE: "Validate Idea",
        };

        return labels[feature] || "General";
    };

    const getTransactionTitle = (transaction) => {
        const type = transaction.transaction_type;

        if (type === "PURCHASE") return "Credit purchase";
        if (type === "REFUND") return "Credit refund";
        if (type === "BONUS") return "Credit bonus";
        if (type === "ADJUSTMENT") return "Credit adjustment";

        if (transaction.feature) {
            return `${getFeatureLabel(transaction.feature)} analysis`;
        }

        return transaction.action
            ? transaction.action.replaceAll("_", " ")
            : "Credit transaction";
    };

    const getTransactionDescription = (transaction) => {
        if (transaction.description) {
            return transaction.description;
        }

        if (transaction.action) {
            return transaction.action
                .replaceAll("_", " ")
                .toLowerCase();
        }

        return transaction.transaction_type
            ? transaction.transaction_type.toLowerCase()
            : "Transaction";
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatTime = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    const isCreditAddition = (type) => {
        return [
            "PURCHASE",
            "REFUND",
            "BONUS",
            "ADJUSTMENT",
        ].includes(type);
    };

    const formatAmount = (transaction) => {
        const isAddition = isCreditAddition(
            transaction.transaction_type
        );

        return `${isAddition ? "+" : "-"}${transaction.amount}`;
    };

    const hasActiveFilters =
        search !== "" ||
        featureFilter !== "ALL" ||
        typeFilter !== "ALL" ||
        fromDate !== "" ||
        toDate !== "";

    const clearFilters = () => {
        setSearch("");
        setFeatureFilter("ALL");
        setTypeFilter("ALL");
        setFromDate("");
        setToDate("");
        setPage(1);
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleFeatureChange = (value) => {
        setFeatureFilter(value);
        setPage(1);
    };

    const handleTypeChange = (value) => {
        setTypeFilter(value);
        setPage(1);
    };

    const handleFromDateChange = (value) => {
        setFromDate(value);
        setPage(1);
    };

    const handleToDateChange = (value) => {
        setToDate(value);
        setPage(1);
    };

    const getFeatureIcon = (feature) => {
        const icons = {
            PLAYSTORE: Smartphone,
            REDDIT: MessageCircle,
            VALIDATE: Lightbulb,
        };

        return icons[feature] || ReceiptText;
    };

    const getFeatureStyles = (feature) => {
        const styles = {
            PLAYSTORE: {
                color: "text-emerald-700",
                bg: "bg-emerald-50",
            },
            REDDIT: {
                color: "text-orange-600",
                bg: "bg-orange-50",
            },
            VALIDATE: {
                color: "text-violet-700",
                bg: "bg-violet-50",
            },
        };

        return styles[feature] || {
            color: "text-slate-600",
            bg: "bg-slate-100",
        };
    };

    const showingFrom = totalTransactions === 0
        ? 0
        : (page - 1) * pageSize + 1;

    const showingTo = Math.min(
        page * pageSize,
        totalTransactions
    );

    return (
        <div className="min-h-screen bg-white px-5 py-8 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-7xl space-y-8">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-violet-600">
                            <Link href="/profile" className="hover:text-violet-700">
                                My Account
                            </Link>
                            <span className="text-slate-300">/</span>
                            <span>Credit Usage</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Credit Usage
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Track your credit balance, analysis usage and transaction history.
                        </p>
                    </div>

                    <Link
                        href="/profile/billing"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                    >
                        <Plus size={16} />
                        Buy Credits
                    </Link>
                </div>

                {/* Overview Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    {/* Available Balance */}
                    <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-50/50 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                                <Coins size={20} />
                            </div>
                            <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                                Available
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Credit Balance
                        </p>

                        <div className="mt-1 flex items-baseline gap-2">
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                                {loadingCredits && !hasFetched
                                    ? "..."
                                    : (credits ?? 0).toLocaleString()}
                            </h2>
                            <span className="text-xs text-slate-400">
                                credits
                            </span>
                        </div>
                    </div>

                    {/* Credits Used */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <TrendingUp size={20} />
                            </div>
                            <span className="text-[11px] font-semibold text-slate-400">
                                This month
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Credits Consumed
                        </p>

                        <div className="mt-1 flex items-baseline gap-2">
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                                —
                            </h2>
                            <span className="text-xs text-slate-400">
                                credits
                            </span>
                        </div>

                        <p className="mt-2 text-[11px] text-slate-400">
                            Monthly summary endpoint required
                        </p>
                    </div>

                    {/* Total Runs */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Activity size={20} />
                            </div>
                            <span className="text-[11px] font-semibold text-slate-400">
                                This month
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Analysis Runs
                        </p>

                        <div className="mt-1 flex items-baseline gap-2">
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                                —
                            </h2>
                            <span className="text-xs text-slate-400">
                                analyses
                            </span>
                        </div>

                        <p className="mt-2 text-[11px] text-slate-400">
                            Analysis summary endpoint required
                        </p>
                    </div>

                    {/* Completed Runs */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <ReceiptText size={20} />
                            </div>
                            <span className="text-[11px] font-semibold text-emerald-600">
                                Successful
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Completed Runs
                        </p>

                        <div className="mt-1 flex items-baseline gap-2">
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                                —
                            </h2>
                            <span className="text-xs text-slate-400">
                                completed
                            </span>
                        </div>

                        <p className="mt-2 text-[11px] text-slate-400">
                            Analysis summary endpoint required
                        </p>
                    </div>
                </div>

                {/* Feature Usage */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Feature Usage
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Credit consumption across your workspaces this month.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
                        <Activity size={22} className="text-slate-300" />
                        <p className="mt-2 text-sm font-semibold text-slate-600">
                            Usage breakdown unavailable
                        </p>
                        <p className="mt-1 max-w-md text-xs text-slate-400">
                            Feature-level credit consumption and analysis counts will appear here once the monthly usage summary endpoint is available.
                        </p>
                    </div>
                </section>

                {/* Transaction History */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Transaction History
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Review your credit purchases and usage.
                                </p>
                            </div>

                            <div className="relative w-full sm:max-w-xs">
                                <Search
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    placeholder="Search transactions..."
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:ring-2 focus:ring-violet-100"
                                />
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="mt-5 flex flex-wrap items-end gap-3">
                            <div className="flex items-center gap-1.5 pb-2 text-xs font-semibold text-slate-500">
                                <Filter size={14} />
                                Filters
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                    Feature
                                </label>
                                <select
                                    value={featureFilter}
                                    onChange={(e) => handleFeatureChange(e.target.value)}
                                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 outline-none focus:border-violet-300"
                                >
                                    <option value="ALL">All Features</option>
                                    <option value="PLAYSTORE">Play Store</option>
                                    <option value="REDDIT">Reddit</option>
                                    <option value="VALIDATE">Validate Idea</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                    Transaction Type
                                </label>
                                <select
                                    value={typeFilter}
                                    onChange={(e) => handleTypeChange(e.target.value)}
                                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 outline-none focus:border-violet-300"
                                >
                                    <option value="ALL">All Transactions</option>
                                    <option value="USAGE">Credit Usage</option>
                                    <option value="PURCHASE">Purchases</option>
                                    <option value="REFUND">Refunds</option>
                                    <option value="BONUS">Bonuses</option>
                                    <option value="ADJUSTMENT">Adjustments</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    value={fromDate}
                                    max={toDate || undefined}
                                    onChange={(e) => handleFromDateChange(e.target.value)}
                                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 outline-none focus:border-violet-300"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                    To Date
                                </label>
                                <input
                                    type="date"
                                    value={toDate}
                                    min={fromDate || undefined}
                                    onChange={(e) => handleToDateChange(e.target.value)}
                                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 outline-none focus:border-violet-300"
                                />
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-violet-600 transition hover:bg-violet-50"
                                >
                                    <X size={13} />
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70">
                                    <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        Transaction
                                    </th>
                                    <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        Feature
                                    </th>
                                    <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        Date
                                    </th>
                                    <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        Credits
                                    </th>
                                    <th className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        Balance After
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-14 text-center">
                                            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                                            <p className="mt-3 text-xs text-slate-500">
                                                Loading transactions...
                                            </p>
                                        </td>
                                    </tr>
                                ) : isError ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-14 text-center">
                                            <p className="text-sm font-semibold text-rose-600">
                                                Failed to load transactions
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                {error?.response?.data?.detail ||
                                                    error?.message ||
                                                    "Something went wrong. Please try again."}
                                            </p>
                                        </td>
                                    </tr>
                                ) : transactions.length > 0 ? (
                                    transactions.map((transaction) => {
                                        const isAddition = isCreditAddition(
                                            transaction.transaction_type
                                        );

                                        const Icon = getFeatureIcon(
                                            transaction.feature
                                        );

                                        const featureStyles = getFeatureStyles(
                                            transaction.feature
                                        );

                                        return (
                                            <tr
                                                key={transaction.id}
                                                className="transition hover:bg-violet-50/30"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isAddition ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                                                            {isAddition ? (
                                                                <ArrowDownRight size={17} />
                                                            ) : (
                                                                <ArrowUpRight size={17} />
                                                            )}
                                                        </div>

                                                        <div>
                                                            <p className="text-xs font-bold capitalize text-slate-800">
                                                                {getTransactionTitle(transaction)}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] capitalize text-slate-400">
                                                                {getTransactionDescription(transaction)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                                        {transaction.feature && (
                                                            <Icon
                                                                size={12}
                                                                className={featureStyles.color}
                                                            />
                                                        )}
                                                        {getFeatureLabel(transaction.feature)}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <p className="text-xs font-medium text-slate-700">
                                                        {formatDate(transaction.created_at)}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        {formatTime(transaction.created_at)}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`text-sm font-bold tabular-nums ${isAddition ? "text-emerald-600" : "text-rose-600"}`}>
                                                        {formatAmount(transaction)}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <span className="text-xs font-semibold tabular-nums text-slate-700">
                                                        {transaction.balance_after?.toLocaleString() ?? "—"}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-14 text-center">
                                            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                                <ReceiptText size={20} />
                                            </div>
                                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                                No transactions found
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Try changing your search or filters.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                        <p className="text-xs text-slate-500">
                            Showing{" "}
                            <span className="font-semibold text-slate-700">
                                {showingFrom} - {showingTo}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-slate-700">
                                {totalTransactions}
                            </span>{" "}
                            transactions
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1 || isFetching}
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <span className="min-w-16 text-center text-xs font-semibold text-slate-600">
                                {page} / {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={page >= totalPages || isFetching}
                                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Footer Note */}
                <div className="flex items-start gap-2 rounded-xl border border-violet-100 bg-violet-50/40 px-4 py-3.5">
                    <CalendarDays size={16} className="mt-0.5 shrink-0 text-violet-600" />
                    <p className="text-xs leading-relaxed text-slate-600">
                        Transaction history is retrieved directly from your credit ledger. Monthly usage statistics and feature-level analysis counts will be displayed when the usage summary API is connected.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CreditUsagePage;