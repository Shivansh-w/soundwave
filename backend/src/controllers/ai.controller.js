const ai = require("ai");
const { DJ_SYSTEM_PROMPT, djModel } = require("../config/ai.config");

async function aiHealthPing(req, res) {
  try {
    const messages = req.body.messages;

    // if (!messages || typeof messages !== "string" || !messages.trim()) {
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "Messages array is required" });
    }

    const modelMessages = await ai.convertToModelMessages(messages);

    const text = await ai.streamText({
      model: djModel,
      system: DJ_SYSTEM_PROMPT,
      messages: modelMessages,
    });

    // return res.status(200).json({ reply: text });
    await ai.pipeUIMessageStreamToResponse({
      response: res,
      stream: ai.toUIMessageStream({ stream: text.stream }),
    });
  } catch (error) {
    console.error("AI SDK setup error: ", error);
    return res.status(500).json({ message: "AI provider call failed" });
  }
}

module.exports = { aiHealthPing };
