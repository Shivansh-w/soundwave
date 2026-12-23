export const musicKeys = {
  all: ["musics"] as const,
  list: (search = "") => ["musics", "infinite", search] as const,
  albumsAll: ["albums"] as const,
  albums: (search = "") => ["albums", "infinite", search] as const,
  album: (albumId: string) => ["album", albumId] as const,
};
