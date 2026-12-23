const mongoose = require("mongoose");

const albumSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    musics: [{ type: mongoose.Schema.Types.ObjectId, ref: "Music" }],
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

albumSchema.index({ createdAt: -1 });
albumSchema.index({ title: 1 });

const albumModel = mongoose.model("Album", albumSchema);

module.exports = albumModel;
