const { tool, embed } = require("ai");
const { z } = require("zod");
const { google } = require("@ai-sdk/google");
const musicModel = require("../models/music.model.js");
const albumModel = require("../models/album.model.js");
const userModel = require("../models/user.model.js");
const { escapeRegex } = require("../utils/music.js");

const MAX_DJ_STEPS = 5;

function formatTrack(track) {
  return {
    title: track.title,
    artist: track.artist?.username ?? "Unknown Artist",
  };
}

const catalogTools = {
  searchTracks: tool({
    description:
      "Search Soundwave's music catalog by track title or artist username. Use this whenever the user asks for a specific song, keyword, or artist.",
    inputSchema: z.object({
      query: z
        .string()
        .trim()
        .min(1)
        .max(80)
        .describe("Song title keyword or artist username to search for"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(15)
        .default(8)
        .describe("Maximum number of tracks to return (1 to 15)"),
    }),
    execute: async ({ query, limit }) => {
      const searchRegex = new RegExp(escapeRegex(query), "i");
      const matchingArtists = await userModel
        .find({ username: searchRegex })
        .distinct("_id");

      const tracks = await musicModel
        .find({
          $or: [{ title: searchRegex }, { artist: { $in: matchingArtists } }],
        })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("title artist")
        .populate("artist", "username")
        .lean();

      return tracks.map(formatTrack);
    },
  }),

  getLatestCatalog: tool({
    description:
      "Fetch the latest tracks and albums on Soundwave. Use this when the user asks what is new, wants general recommendations, or does not name a specific song or artist.",
    inputSchema: z.object({
      limit: z
        .number()
        .int()
        .min(1)
        .max(15)
        .default(10)
        .describe("Maximum number of recent tracks to fetch (1 to 15)"),
    }),
    execute: async ({ limit }) => {
      const [rawTracks, rawAlbums] = await Promise.all([
        musicModel
          .find({})
          .sort({ createdAt: -1 })
          .limit(limit)
          .select("title artist")
          .populate("artist", "username")
          .lean(),
        albumModel
          .find({})
          .sort({ createdAt: -1 })
          .limit(5)
          .select("title artist musics")
          .populate("artist", "username")
          .lean(),
      ]);

      return {
        tracks: rawTracks.map(formatTrack),
        albums: rawAlbums.map((album) => ({
          title: album.title,
          artist: album.artist?.username ?? "Unknown Artist",
          trackCount: Array.isArray(album.musics) ? album.musics.length : 0,
        })),
      };
    },
  }),

  searchAlbums: tool({
    description:
      "Search Soundwave's albums by album title or artist username and return each album's tracks. Use this when the user asks about albums, EPs, or tracks inside an album.",
    inputSchema: z.object({
      query: z
        .string()
        .trim()
        .min(1)
        .max(80)
        .describe("Album title keyword or artist username to search for"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(10)
        .default(5)
        .describe("Maximum number of albums to return (1 to 10)"),
    }),
    execute: async ({ query, limit }) => {
      const searchRegex = new RegExp(escapeRegex(query), "i");
      const matchingArtists = await userModel
        .find({ username: searchRegex })
        .distinct("_id");

      const albums = await albumModel
        .find({
          $or: [{ title: searchRegex }, { artist: { $in: matchingArtists } }],
        })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("title artist musics")
        .populate("artist", "username")
        .populate({
          path: "musics",
          select: "title artist",
          populate: { path: "artist", select: "username" },
        })
        .lean();

      return albums.map((album) => ({
        title: album.title,
        artist: album.artist?.username ?? "Unknown Artist",
        tracks: (album.musics ?? []).map(formatTrack),
      }));
    },
  }),
  searchTracksByMood: tool({
    description:
      "Search the Soundwave catalog by mood, vibe, energy, instruments, or listening scenario (e.g., 'rainy midnight drive', 'chill study session', 'high energy workout'). Use this when the user describes a feeling or atmosphere rather than an exact track or artist name.",
    inputSchema: z.object({
      moodQuery: z
        .string()
        .trim()
        .min(1)
        .describe(
          "Natural-language description of the desired mood, vibe, or sonic style",
        ),
      limit: z.number().int().min(1).max(10).default(5),
    }),
    execute: async ({ moodQuery, limit }) => {
      const { embedding } = await embed({
        model: google.embedding("gemini-embedding-001"),
        value: moodQuery,
      });

      const tracks = await musicModel.aggregate([
        {
          $vectorSearch: {
            index: "music_vector_index",
            path: "embedding",
            queryVector: embedding,
            numCandidates: 50,
            limit,
          },
        },
        {
          $addFields: {
            score: { $meta: "vectorSearchScore" },
          },
        },
        {
          $match: {
            score: { $gte: 0.7 },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "artist",
            foreignField: "_id",
            as: "artistInfo",
          },
        },
        {
          $unwind: {
            path: "$artistInfo",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            title: 1,
            aiSummary: 1,
            score: 1,
            artist: { $ifNull: ["$artistInfo.username", "Unknown Artist"] },
          },
        },
      ]);

      return tracks;
    },
  }),
};

module.exports = { catalogTools, MAX_DJ_STEPS };
