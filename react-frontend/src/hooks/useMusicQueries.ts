import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { musicApi } from "../api";
import { musicKeys } from "../queryKeys";
import { usePlayerStore } from "../stores/playerStore";

export function useInfiniteMusics(search = "") {
  const trimmedSearch = search.trim();
  const isSearching = trimmedSearch.length > 0;

  return useInfiniteQuery({
    queryKey: musicKeys.list(trimmedSearch),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      musicApi.list(pageParam, isSearching ? trimmedSearch : ""),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasNextPage ? allPages.length + 1 : undefined,
  });
}

export function useInfiniteAlbums(search = "") {
  const trimmedSearch = search.trim();
  const isSearching = trimmedSearch.length > 0;

  return useInfiniteQuery({
    queryKey: musicKeys.albums(trimmedSearch),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      musicApi.listAlbums(pageParam, isSearching ? trimmedSearch : ""),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasNextPage ? allPages.length + 1 : undefined,
  });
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

export function useDeleteMusic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: musicApi.deleteMusic,
    onSuccess: async (_, musicId) => {
      if (usePlayerStore.getState().track?.id === musicId) {
        usePlayerStore.getState().clearTrack();
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: musicKeys.all }),
        queryClient.invalidateQueries({ queryKey: musicKeys.albumsAll }),
        queryClient.invalidateQueries({ queryKey: ["album"] }),
      ]);
    },
  });
}

export function useCreateAlbum() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: musicApi.createAlbum,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: musicKeys.all }),
        queryClient.invalidateQueries({ queryKey: musicKeys.albumsAll }),
      ]);
    },
  });
}

export function useDeleteAlbum() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: musicApi.deleteAlbum,
    onSuccess: async (_, albumId) => {
      if (usePlayerStore.getState().albumId === albumId) {
        usePlayerStore.getState().clearTrack();
      }
      queryClient.removeQueries({ queryKey: musicKeys.album(albumId) });
      await queryClient.invalidateQueries({ queryKey: musicKeys.albumsAll });
    },
  });
}

export function useRemoveMusicFromAlbum() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ albumId, musicId }: { albumId: string; musicId: string }) =>
      musicApi.removeMusicFromAlbum(albumId, musicId),
    onSuccess: async (_, { albumId, musicId }) => {
      const player = usePlayerStore.getState();
      if (player.albumId === albumId && player.track?.id === musicId) {
        player.clearTrack();
      }
      await queryClient.invalidateQueries({
        queryKey: musicKeys.album(albumId),
      });
    },
  });
}
