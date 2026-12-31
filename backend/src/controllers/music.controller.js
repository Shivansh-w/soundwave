const mongoose = require("mongoose");
const musicModel = require("../models/music.model");
const albumModel = require("../models/album.model");
const userModel = require("../models/user.model");
const { uploadFile, deleteFile } = require("../services/storage.service");
const { indexUploadedMusic } = require("../services/musicEmbedding");
const {
  MAX_MUSIC_LIMIT,
  MAX_ALBUM_LIMIT,
  escapeRegex,
} = require("../utils/music");

async function buildSearchFilter(rawSearch) {
  const search = typeof rawSearch === "string" ? rawSearch.trim() : "";
  if (!search) {
    return {};
  }
  const searchRegex = new RegExp(escapeRegex(search), "i");
  const matchingArtists = await userModel
    .find({ username: searchRegex })
    .distinct("_id");
  return {
    $or: [{ title: searchRegex }, { artist: { $in: matchingArtists } }],
  };
}

async function createMusic(req, res) {
  try {
    const { title } = req.body;
    const file = req.file;

    if (!(title && file)) {
      return res
        .status(400)
        .json({ message: "Title and music file both are required!" });
    }
    const result = await uploadFile(file.buffer.toString("base64"));

    const music = await musicModel.create({
      uri: result.url,
      title,
      artist: req.user.userId,
      fileId: result.fileId,
    });

    res.status(201).json({
      message: "Music created successfully",
      music: {
        id: music._id,
        uri: music.uri,
        title: music.title,
        artist: music.artist,
      },
    });

    const mediaType =
      file.mimetype && file.mimetype !== "application/octet-stream"
        ? file.mimetype
        : "audio/mp3";

    indexUploadedMusic({
      musicId: music._id,
      title: music.title,
      artistId: req.user.userId,
      audioBuffer: file.buffer,
      mediaType,
    });
  } catch (error) {
    if (res.headersSent) {
      console.error("Post-response music indexing error:", error);
      return;
    }
    return res
      .status(500)
      .json({ message: "Error creating music", error: error.message });
  }
}

async function deleteMusic(req, res) {
  try {
    const { id } = req.params;
    const artistId = req.user?.userId;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid music ID" });
    }

    const music = await musicModel.findById(id);
    if (!music) {
      return res.status(404).json({ message: "Music not found" });
    }
    if (music.artist.toString() !== artistId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorised to delete this track" });
    }
    await albumModel.updateMany(
      { musics: music._id },
      { $pull: { musics: music._id } },
    );
    await music.deleteOne();

    if (music.fileId) {
      await deleteFile(music.fileId);
    }
    return res.status(200).json({ message: "Music deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to delete music" });
  }
}

async function createAlbum(req, res) {
  try {
    const { title, musics } = req.body;

    const album = await albumModel.create({
      title,
      artist: req.user.userId,
      musics: musics,
    });

    res.status(201).json({
      message: "Album created successfully",
      album: {
        id: album._id,
        title: album.title,
        musics: album.musics,
        artist: album.artist,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating album", error: error.message });
  }
}

async function deleteAlbum(req, res) {
  try {
    const { id } = req.params;
    const artistId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid album ID" });
    }

    const album = await albumModel.findById(id);

    if (!album) {
      return res.status(404).json({ message: "Album not found" });
    }

    if (album.artist.toString() !== artistId.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete your own albums" });
    }

    await album.deleteOne();

    return res.status(200).json({ message: "Album deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to delete album" });
  }
}

async function removeMusicFromAlbum(req, res) {
  try {
    const { albumId, musicId } = req.params;
    const artistId = req.user.userId;

    if (
      !mongoose.Types.ObjectId.isValid(albumId) ||
      !mongoose.Types.ObjectId.isValid(musicId)
    ) {
      return res.status(400).json({ message: "Invalid album or music ID" });
    }

    const album = await albumModel.findById(albumId);
    if (!album) {
      return res.status(404).json({ message: "Album not found" });
    }

    if (album.artist.toString() !== artistId.toString()) {
      return res
        .status(403)
        .json({ message: "You can only edit your own albums" });
    }

    const hasTrack = album.musics.some((id) => id.toString() === musicId);
    if (!hasTrack) {
      return res.status(404).json({ message: "Music not found in this album" });
    }

    await albumModel.updateOne(
      { _id: album._id },
      { $pull: { musics: musicId } },
    );

    return res
      .status(200)
      .json({ message: "Track removed from album successfully" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Failed to remove track from album" });
  }
}

async function getAllMusics(req, res) {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = MAX_MUSIC_LIMIT;
    const skip = (page - 1) * limit;
    const filter = await buildSearchFilter(req.query.search);

    const rawMusics = await musicModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit + 1)
      .select("title uri artist")
      .populate("artist", "username");

    const hasNextPage = rawMusics.length > limit;
    const musics = hasNextPage ? rawMusics.slice(0, limit) : rawMusics;

    return res.status(200).json({
      message: "Musics fetched successfully",
      musics,
      hasNextPage,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch musics" });
  }
}

async function getAllAlbums(req, res) {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = MAX_ALBUM_LIMIT;
    const skip = (page - 1) * limit;
    const filter = await buildSearchFilter(req.query.search);

    const rawAlbums = await albumModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit + 1)
      .select("title artist")
      .populate("artist", "username");

    const hasNextPage = rawAlbums.length > limit;
    const albums = hasNextPage ? rawAlbums.slice(0, limit) : rawAlbums;

    res
      .status(200)
      .json({ message: "Albums fetched successfully", albums, hasNextPage });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch albums" });
  }
}

async function getAlbumById(req, res) {
  try {
    const { albumId } = req.params;
    const album = await albumModel
      .findById(albumId)
      .populate("artist", "username")
      .populate({
        path: "musics",
        select: "title uri artist",
        populate: { path: "artist", select: "username" },
      });

    if (!album) {
      return res.status(404).json({ message: "Album not found" });
    }

    res.status(200).json({ message: "Album fetched successfully", album });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching album", error: error.message });
  }
}

module.exports = {
  createMusic,
  deleteMusic,
  createAlbum,
  deleteAlbum,
  removeMusicFromAlbum,
  getAllMusics,
  getAllAlbums,
  getAlbumById,
};
