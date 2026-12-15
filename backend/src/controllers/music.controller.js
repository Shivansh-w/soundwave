const musicModel = require("../models/music.model");
const albumModel = require("../models/album.model");
const { uploadFile } = require("../services/storage.service");
const jwt = require("jsonwebtoken");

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
      .populate("musics", "title uri");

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
  createAlbum,
  getAllMusics,
  getAllAlbums,
  getAlbumById,
};
