const ai = require("ai");
const { DJ_SYSTEM_PROMPT, djModel } = require("../config/ai.config");
const { catalogTools, MAX_DJ_STEPS } = require("../config/catalogTools");

async function chatWithDj(req, res) {
  try {
    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "Messages array is required" });
    }

    const modelMessages = await ai.convertToModelMessages(messages);

    const text = ai.streamText({
      model: djModel,
      system: DJ_SYSTEM_PROMPT,
      messages: modelMessages,
      tools: catalogTools,
      stopWhen: ai.stepCountIs(MAX_DJ_STEPS),
      prepareStep: ({ stepNumber }) => {
        if (stepNumber >= MAX_DJ_STEPS - 1) {
          return { toolChoice: "none" };
        }
      },
    });

    await ai.pipeUIMessageStreamToResponse({
      response: res,
      stream: ai.toUIMessageStream({ stream: text.stream }),
    });
  } catch (error) {
    console.error("AI SDK setup error: ", error);
    if (res.headerSent) {
      return res.end();
    }
    return res.status(500).json({ message: "AI provider call failed" });
  }
}

module.exports = { chatWithDj };
