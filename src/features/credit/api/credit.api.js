import api from "@/lib/axios";

export const getCreditTransactions = async ({
    page = 1,
    page_size = 10,
    feature,
    transaction_type,
    from_date,
    to_date,
    search,
} = {}) => {
    const params = {
        page,
        page_size,
        ...(feature && { feature }),
        ...(transaction_type && { transaction_type }),
        ...(from_date && { from_date }),
        ...(to_date && { to_date }),
        ...(search?.trim() && { search: search.trim() }),
    };

    const response = await api.get("/credits/usage/transactions", {
        params,
    });

    return response.data;
};