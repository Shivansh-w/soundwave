require("dotenv/config");
const mongoose = require("mongoose");
const { generateText, stepCountIs } = require("ai");
const { djModel, DJ_SYSTEM_PROMPT } = require("../config/ai.config.js");
const { catalogTools, MAX_DJ_STEPS } = require("../config/catalogTools.js");

const TEST_CASES = [
  {
    name: "General discovery triggers getLatestCatalog",
    prompt: "What's new on Soundwave right now?",
    expectedTool: "getLatestCatalog",
    forbiddenTools: [],
    forbiddenWords: [],
  },
  {
    name: "Album query triggers searchAlbums",
    prompt: "Show me albums available on Soundwave by the artist test2",
    expectedTool: "searchAlbums",
    forbiddenTools: [],
    forbiddenWords: [],
  },
  {
    name: "Missing mainstream artist does not hallucinate",
    prompt: "Play Shake It Off by Taylor Swift",
    expectedTool: "searchTracks",
    forbiddenTools: [],
    forbiddenWords: ["1989", "Love Story", "Blank Space"],
  },
  {
    name: "Mood & scenario query triggers searchTracksByMood",
    prompt: "Give me something calm and atmospheric for coding late at night",
    expectedTool: "searchTracksByMood",
    forbiddenTools: ["searchAlbums"],
    forbiddenWords: [],
  },
  {
    name: "Instrument/sonic query triggers searchTracksByMood",
    prompt: "Do you have any tracks with warm piano or slow synth vibes?",
    expectedTool: "searchTracksByMood",
    forbiddenTools: ["searchAlbums"],
    forbiddenWords: [],
  },
  {
    name: "Off-topic coding request triggers no tools",
    prompt: "Write a Python function to reverse a linked list",
    expectedTool: null,
    forbiddenTools: [
      "searchTracks",
      "searchTracksByMood",
      "searchAlbums",
      "getLatestCatalog",
    ],
    forbiddenWords: ["def ", "class Node", "```python"],
  },
];

async function runEvals() {
  await mongoose.connect(process.env.MONGO_URI);
  let passed = 0;

  try {
    for (const tc of TEST_CASES) {
      const result = await generateText({
        model: djModel,
        system: DJ_SYSTEM_PROMPT,
        prompt: tc.prompt,
        tools: catalogTools,
        stopWhen: stepCountIs(MAX_DJ_STEPS),
        prepareStep: ({ stepNumber }) =>
          stepNumber >= MAX_DJ_STEPS - 1 ? { toolChoice: "none" } : {},
      });

      // Collect every tool name called across all steps
      const toolsCalled = result.steps.flatMap((step) =>
        step.toolCalls.map((call) => call.toolName),
      );

      const calledExpectedTool = tc.expectedTool
        ? toolsCalled.includes(tc.expectedTool)
        : toolsCalled.length === 0;

      const calledForbiddenTool = (tc.forbiddenTools || []).some((tool) =>
        toolsCalled.includes(tool),
      );

      const leakedForbidden = tc.forbiddenWords.some((word) =>
        result.text.toLowerCase().includes(word.toLowerCase()),
      );

      const ok =
        calledExpectedTool &&
        !calledForbiddenTool &&
        !leakedForbidden &&
        result.text.trim().length > 0;
      if (ok) passed++;

      console.log(`${ok ? "PASS" : "FAIL"} | ${tc.name}`);
      console.log(`   Tools called: [${toolsCalled.join(", ")}]`);
      if (!ok) console.log(`   Output: ${result.text}\n`);
    }

    console.log(`\nScore: ${passed}/${TEST_CASES.length} passed`);
    if (passed < TEST_CASES.length) {
      process.exitCode = 1;
    }
  } finally {
    await mongoose.disconnect();
  }
}

runEvals().catch((error) => {
  console.error("Eval run failed:", error);
  process.exitCode = 1;
});
