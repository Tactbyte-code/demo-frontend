import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getQueries } from "../api/validate.api";

export const useGetQueries = (userId, page = 1, pageSize = 10, options = {}) => {
    return useQuery({
        queryKey: ["validate-queries", userId, page, pageSize],
        queryFn: () => getQueries(page, pageSize),
        enabled: !!userId && (options.enabled ?? true),
        placeholderData: keepPreviousData,
        staleTime: 60 * 1000,
    });
};