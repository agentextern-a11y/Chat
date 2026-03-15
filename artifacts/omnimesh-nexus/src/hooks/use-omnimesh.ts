import { 
  useListNodes, 
  useGetNode,
  useCreateNode,
  useUpdateNode,
  useDeleteNode,
  useListBridges,
  useListMessages,
  useLogMessage,
  useGetFederatedMetrics,
  usePredictTransport,
  useGetNetworkStats
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

// Re-export workspace generated hooks with cache invalidation wrappers

export function useNodes() {
  return useListNodes();
}

export function useNode(id: number) {
  return useGetNode(id, { query: { enabled: !!id } });
}

export function useCreateMeshNode() {
  const queryClient = useQueryClient();
  const mutation = useCreateNode();
  
  return {
    ...mutation,
    mutateAsync: async (data: any) => {
      const res = await mutation.mutateAsync({ data });
      queryClient.invalidateQueries({ queryKey: ["/api/nodes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/network/stats"] });
      return res;
    }
  };
}

export function useUpdateMeshNode() {
  const queryClient = useQueryClient();
  const mutation = useUpdateNode();
  
  return {
    ...mutation,
    mutateAsync: async ({ nodeId, data }: { nodeId: number, data: any }) => {
      const res = await mutation.mutateAsync({ nodeId, data });
      queryClient.invalidateQueries({ queryKey: ["/api/nodes"] });
      return res;
    }
  };
}

export function useDeleteMeshNode() {
  const queryClient = useQueryClient();
  const mutation = useDeleteNode();
  
  return {
    ...mutation,
    mutateAsync: async ({ nodeId }: { nodeId: number }) => {
      const res = await mutation.mutateAsync({ nodeId });
      queryClient.invalidateQueries({ queryKey: ["/api/nodes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/network/stats"] });
      return res;
    }
  };
}

export function useBridges() {
  return useListBridges();
}

export function useMessages(limit = 50) {
  return useListMessages({ limit });
}

export function useFederatedMetrics() {
  return useGetFederatedMetrics();
}

export function useTransportPrediction() {
  const mutation = usePredictTransport();
  
  return {
    ...mutation,
    mutateAsync: async (data: any) => {
      return mutation.mutateAsync({ data });
    }
  };
}

export function useNetworkStats() {
  return useGetNetworkStats({ query: { refetchInterval: 10000 } });
}
