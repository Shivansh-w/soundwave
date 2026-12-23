const MAX_MUSIC_LIMIT = 10;
const MAX_ALBUM_LIMIT = 10;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = { MAX_MUSIC_LIMIT, MAX_ALBUM_LIMIT, escapeRegex };
