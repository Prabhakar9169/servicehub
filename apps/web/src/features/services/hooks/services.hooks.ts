
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  fetchServices,
  fetchServiceById,
  createService,
  updateService,
  deleteService,
} from "../services.api";

import type {
  CreateServicePayload,
  UpdateServicePayload,
} from "../services.api";

export const SERVICES_QUERY_KEY = ["services"] as const;

// Get all services
export function useServices() {
  return useQuery({
    queryKey: SERVICES_QUERY_KEY,
    queryFn: fetchServices,
    staleTime: 60 * 1000,
  });
}

// Get single service
export function useService(id: number) {
  return useQuery({
    queryKey: [...SERVICES_QUERY_KEY, id],
    queryFn: () => fetchServiceById(id),
    enabled: id > 0,
  });
}

// Create service
export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateServicePayload) => createService(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SERVICES_QUERY_KEY,
      });
    },
  });
}

// Update service
export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateServicePayload;
    }) => updateService(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: SERVICES_QUERY_KEY,
      });

      queryClient.invalidateQueries({
        queryKey: [...SERVICES_QUERY_KEY, variables.id],
      });
    },
  });
}

// Delete service
export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteService(id),

    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: SERVICES_QUERY_KEY,
      });

      queryClient.removeQueries({
        queryKey: [...SERVICES_QUERY_KEY, id],
      });
    },
  });
}
