const mongoose = require("mongoose");
const musicModel = require("../models/music.model");
const albumModel = require("../models/album.model");
const { uploadFile, deleteFile } = require("../services/storage.service");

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
  } catch (error) {
    res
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
  const musics = await musicModel.find().populate("artist", "username email");

  res.status(200).json({ message: "Musics fetched successfully", musics });
}

async function getAllAlbums(req, res) {
  const albums = await albumModel
    .find()
    .select("title artist")
    .populate("artist", "username email");

  res.status(200).json({ message: "Albums fetched successfully", albums });
}

async function getAlbumById(req, res) {
  try {
    const { albumId } = req.params;
    const album = await albumModel
      .findById(albumId)
      .populate("artist", "username email")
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
