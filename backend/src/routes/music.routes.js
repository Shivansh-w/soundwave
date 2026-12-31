const express = require("express");
const musicController = require("../controllers/music.controller");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const multer = require("multer");
const { MAX_TRACK_SIZE_MB, MAX_TRACK_SIZE_BYTES } = require("../utils/music");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_TRACK_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    const isAudio = file.mimetype.startsWith("audio/");
    cb(isAudio ? null : new Error("Only audio files are allowed"), isAudio);
  },
});

function uploadSingleMusic(req, res, next) {
  upload.single("music")(req, res, (err) => {
    if (!err) {
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          message: `Audio file must be ${MAX_TRACK_SIZE_MB} MB or smaller.`,
        });
      }
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  });
}

router.post(
  "/upload",
  authMiddleware.authenticate,
  authMiddleware.authArtist,
  uploadSingleMusic,
  musicController.createMusic,
);
router.delete(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.authArtist,
  musicController.deleteMusic,
);
router.post(
  "/album",
  authMiddleware.authenticate,
  authMiddleware.authArtist,
  musicController.createAlbum,
);
router.delete(
  "/album/:id",
  authMiddleware.authenticate,
  authMiddleware.authArtist,
  musicController.deleteAlbum,
);
router.delete(
  "/album/:albumId/music/:musicId",
  authMiddleware.authenticate,
  authMiddleware.authArtist,
  musicController.removeMusicFromAlbum,
);
router.get("/", authMiddleware.authenticate, musicController.getAllMusics);
router.get(
  "/albums",
  authMiddleware.authenticate,
  musicController.getAllAlbums,
);
router.get(
  "/albums/:albumId",
  authMiddleware.authenticate,
  musicController.getAlbumById,
);

module.exports = router;
