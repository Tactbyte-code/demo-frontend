import { useQuery } from "@tanstack/react-query";
import { getCreditTransactions } from "../api/credit.api";

export const useGetCreditTransactions = (filters = {}) => {
    const {
        page = 1,
        page_size = 10,
        feature,
        transaction_type,
        from_date,
        to_date,
        search,
    } = filters;

    return useQuery({
        queryKey: [
            "credit-transactions",
            {
                page,
                page_size,
                feature,
                transaction_type,
                from_date,
                to_date,
                search,
            },
        ],
        queryFn: () =>
            getCreditTransactions({
                page,
                page_size,
                feature,
                transaction_type,
                from_date,
                to_date,
                search,
            }),
        staleTime: 30 * 1000,
        placeholderData: (previousData) => previousData,
    });
};