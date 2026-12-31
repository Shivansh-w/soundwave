const MAX_MUSIC_LIMIT = 10;
const MAX_ALBUM_LIMIT = 10;
const MAX_TRACK_SIZE_MB = 15;
const MAX_TRACK_SIZE_BYTES = MAX_TRACK_SIZE_MB * 1024 * 1024;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  MAX_MUSIC_LIMIT,
  MAX_ALBUM_LIMIT,
  MAX_TRACK_SIZE_MB,
  MAX_TRACK_SIZE_BYTES,
  escapeRegex,
};
