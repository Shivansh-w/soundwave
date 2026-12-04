export const musicKeys = {
  all: ["music"] as const,
  list: () => ["music"] as const,
  albums: ["albums"] as const,
  album: (albumId: string) => ["album", albumId] as const,
};
