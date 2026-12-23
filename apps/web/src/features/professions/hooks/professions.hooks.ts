
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  professionsApi,
  type CreateProfessionPayload,
  type GetProfessionsParams,
  type UpdateProfessionPayload,
} from "../api/professions.api";

export const professionKeys = {
  all: ["professions"] as const,

  lists: () => [...professionKeys.all, "list"] as const,

  list: (params?: GetProfessionsParams) =>
    [...professionKeys.lists(), params] as const,

  details: () => [...professionKeys.all, "detail"] as const,

  detail: (id: number) =>
    [...professionKeys.details(), id] as const,
};

export function useProfessions(params?: GetProfessionsParams) {
  return useQuery({
    queryKey: professionKeys.list(params),
    queryFn: () => professionsApi.getAll(params),
  });
}

export function useProfession(id: number) {
  return useQuery({
    queryKey: professionKeys.detail(id),
    queryFn: () => professionsApi.getById(id),
    enabled: id > 0,
  });
}

export function useCreateProfession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProfessionPayload) =>
      professionsApi.create(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: professionKeys.all,
      });
    },
  });
}

export function useUpdateProfession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: UpdateProfessionPayload;
    }) => professionsApi.update(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: professionKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: professionKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteProfession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => professionsApi.delete(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: professionKeys.all,
      });
    },
  });
}
