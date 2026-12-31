const mongoose = require("mongoose");

const musicSchema = new mongoose.Schema(
  {
    uri: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileId: {
      type: String,
      required: true,
    },
    aiSummary: {
      type: String,
      default: "",
    },
    embedding: {
      type: [Number],
      select: false,
    },
  },
  { timestamps: true },
);

musicSchema.index({ createdAt: -1 });
musicSchema.index({ title: 1 });

const musicModel = mongoose.model("Music", musicSchema);

module.exports = musicModel;
