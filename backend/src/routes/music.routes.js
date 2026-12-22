const express = require("express");
const musicController = require("../controllers/music.controller");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() });

router.post(
  "/upload",
  authMiddleware.authenticate,
  authMiddleware.authArtist,
  upload.single("music"),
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
