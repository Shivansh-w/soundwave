export type UserRole = "user" | "artist";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface ApiMessage {
  message: string;
}

export interface AuthResponse extends ApiMessage {
  user: AuthUser;
}

export interface ArtistSummary {
  _id: string;
  username: string;
  email: string;
}

export interface Music {
  _id: string;
  uri: string;
  title: string;
  artist: ArtistSummary | string;
}

export interface AlbumSummary {
  _id: string;
  title: string;
  artist: ArtistSummary | string;
}

export interface Album extends AlbumSummary {
  musics: Music[];
}

export interface MusicListResponse extends ApiMessage {
  musics: Music[];
}

export interface AlbumListResponse extends ApiMessage {
  albums: AlbumSummary[];
}

export interface AlbumResponse extends ApiMessage {
  album: Album;
}

export interface CreatedMusic extends ApiMessage {
  music: {
    id: string;
    uri: string;
    title: string;
    artist: string;
  };
}

export interface CreatedAlbum extends ApiMessage {
  album: {
    id: string;
    title: string;
    musics: string[];
    artist: string;
  };
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}

export type LoginInput =
  | { username: string; email?: never; password: string }
  | { email: string; username?: never; password: string };

export interface CreateAlbumInput {
  title: string;
  musics: string[];
}
