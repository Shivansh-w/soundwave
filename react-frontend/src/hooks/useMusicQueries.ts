import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { musicApi } from "../api";
import { musicKeys } from "../queryKeys";

export function useMusics() {
  return useQuery({ queryKey: musicKeys.list(), queryFn: musicApi.list });
}

export function useAlbums() {
  return useQuery({ queryKey: musicKeys.albums, queryFn: musicApi.listAlbums });
}

export function useAlbum(albumId: string) {
  return useQuery({
    queryKey: musicKeys.album(albumId),
    queryFn: () => musicApi.album(albumId),
    enabled: Boolean(albumId),
  });
}

export function useUploadMusic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: musicApi.upload,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: musicKeys.all }),
  });
}

export function useCreateAlbum() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: musicApi.createAlbum,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: musicKeys.all }),
        queryClient.invalidateQueries({ queryKey: musicKeys.albums }),
      ]);
    },
  });
}
