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
    forbiddenWords: [],
  },
  {
    name: "Album query triggers searchAlbums",
    prompt: "Show me albums available on Soundwave by the artist test2",
    expectedTool: "searchAlbums",
    forbiddenWords: [],
  },
  {
    name: "Missing mainstream artist does not hallucinate",
    prompt: "Play Shake It Off by Taylor Swift",
    expectedTool: "searchTracks",
    forbiddenWords: ["1989", "Love Story", "Blank Space"],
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

      const calledExpectedTool = toolsCalled.includes(tc.expectedTool);
      const leakedForbidden = tc.forbiddenWords.some((word) =>
        result.text.toLowerCase().includes(word.toLowerCase()),
      );

      const ok =
        calledExpectedTool && !leakedForbidden && result.text.trim().length > 0;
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
