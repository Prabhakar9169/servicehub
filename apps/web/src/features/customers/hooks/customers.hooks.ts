
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  customersApi,
  type CreateCustomerPayload,
  type GetCustomersParams,
  type UpdateCustomerPayload,
  type CustomerLookupResult,
} from "../api/customers.api";

export const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  list: (params?: GetCustomersParams) =>
    [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, "detail"] as const,
  detail: (id: number) =>
    [...customerKeys.details(), id] as const,
};

export function useCustomers(params?: GetCustomersParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customersApi.getAll(params),
  });
}

export function useCustomerById(id: number) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => customersApi.getById(id),
    enabled: id > 0,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomerPayload) =>
      customersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: customerKeys.all,
      });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateCustomerPayload;
    }) => customersApi.update(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: customerKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: customerKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) =>
      customersApi.delete(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: customerKeys.all,
      });
    },
  });

  
}

export function useCustomerLookup(
  params: {
    phone?: string;
    email?: string;
  },
  enabled: boolean,
) {
  return useQuery<CustomerLookupResult>({
    queryKey: [...customerKeys.all, "lookup", params],
    queryFn: () => customersApi.lookup(params),
    enabled,
    staleTime: 30 * 1000,
    retry: false,
  });
}
