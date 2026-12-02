import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSummary } from "../api/getSummary";

export const useGetSummary = (queryId) => {
    const queryClient = useQueryClient();

    return useQuery({
        queryKey: ["reddit-summary", queryId],
        queryFn: () => getSummary(queryId),
        staleTime: 5 * 60 * 1000,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["reddit-queries"],
            });
        },
    });
};