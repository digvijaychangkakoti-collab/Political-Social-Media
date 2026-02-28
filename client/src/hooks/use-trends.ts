import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useLatestTrend() {
  return useQuery({
    queryKey: [api.trends.getLatest.path],
    queryFn: async () => {
      const res = await fetch(api.trends.getLatest.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch latest trend");
      const data = await res.json();
      return api.trends.getLatest.responses[200].parse(data);
    },
  });
}

export function useSyncTrends() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.trends.sync.path, { 
        method: api.trends.sync.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to sync trends");
      const data = await res.json();
      return api.trends.sync.responses[200].parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trends.getLatest.path] });
    },
  });
}
