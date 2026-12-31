const musicModel = require("../models/music.model");

const userModel = require("../models/user.model");

const { embed, generateText } = require("ai");
const { google } = require("@ai-sdk/google");

const AUDIO_ANALYZER_MODEL = google("gemini-3.5-flash-lite");
const EMBEDDING_MODEL = google.embedding("gemini-embedding-001");

async function generateAudioSummary({
  audioBuffer,
  mediaType = "audio/mp3",
  uri,
}) {
  const audioData = audioBuffer || new URL(uri);
  const { text } = await generateText({
    model: AUDIO_ANALYZER_MODEL,
    maxRetries: 3,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Listen to this track and write 2 to 3 concise sentences describing its genre, tempo, main instruments, vocal style, and emotional mood or listening setting for music discovery.",
          },
          {
            type: "file",
            data: audioData,
            mediaType,
          },
        ],
      },
    ],
  });

  return text.trim();
}

async function generateMusicEmbedding({
  title,
  artistName = "",
  audioBuffer,
  mediaType,
  uri,
  existingSummary = "",
}) {
  const aiSummary =
    existingSummary?.trim() ||
    (await generateAudioSummary({ audioBuffer, mediaType, uri }));

  const searchableText = [
    `Title: ${title}`,
    artistName ? `Artist: ${artistName}` : "",
    `Sound & Mood: ${aiSummary}`,
  ]
    .filter(Boolean)
    .join(" | ");

  const { embedding } = await embed({
    model: EMBEDDING_MODEL,
    value: searchableText,
    maxRetries: 3,
  });

  return { aiSummary, embedding };
}

async function indexUploadedMusic({
  musicId,
  title,
  artistId,
  audioBuffer,
  mediaType,
}) {
  try {
    const artist = await userModel.findById(artistId).select("username");
    const artistName = artist?.username || "";

    const { aiSummary, embedding } = await generateMusicEmbedding({
      title,
      artistName,
      audioBuffer,
      mediaType,
    });

    await musicModel.findByIdAndUpdate(musicId, {
      $set: {
        aiSummary,
        embedding,
      },
    });
  } catch (error) {
    console.error(`Failed to index music ${musicId}:`, error.message);
  }
}

module.exports = { indexUploadedMusic };
