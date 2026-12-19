const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY);

exports.getReply = async (req, res) => {
  try {
    const { userPrompt } = req.body;

    // Get the model
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    // Correct format: contents is an array, each with parts array containing text
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
    });

    // Extract the text
    const fullText =
      result.response.candidates[0]?.content?.parts[0]?.text || "";

    res.json({ result: fullText });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// --- Practice AI coach -----------------------------------------------------
// Hint-first coaching for /practice problems. Reuses the same Gemini key
// (AI_API_KEY) as the editor AI. When no key is configured it answers from
// the problem's built-in hints so the client never dead-ends.

const COACH_MODES = ["hint", "pattern", "review", "complexity", "board", "question"];

function coachFallback(mode, problem, hintLevel) {
  const hints = Array.isArray(problem?.hints) ? problem.hints : [];
  switch (mode) {
    case "pattern":
      return `This is a ${problem?.pattern || "DSA"} problem. Target: ${
        problem?.targetComplexity || "an efficient solution"
      }. Sketch the data flow on the whiteboard, then work through the hints one level at a time.`;
    case "review":
      return "AI review needs AI_API_KEY configured on the server. Meanwhile: run the tests, then check empty input, duplicates, and off-by-one bounds.";
    case "complexity":
      return `Aim for ${problem?.targetComplexity || "better than brute force"}. Count how often each element is visited; nested scans usually point to a map, two pointers, or a sliding window.`;
    case "board":
      return "AI whiteboard reading needs AI_API_KEY configured on the server. Check your sketch covers the input shape, the core idea, a dry run, and edge cases.";
    default: {
      const index = Math.max(
        0,
        Math.min((hintLevel || 1) - 1, hints.length - 1)
      );
      return hints.length
        ? `Hint ${index + 1}: ${hints[index]}`
        : "Break the problem into input, output, and the invariant you need to maintain, then sketch it on the whiteboard.";
    }
  }
}

exports.getCoachReply = async (req, res) => {
  try {
    const {
      mode = "hint",
      question = "",
      hintLevel = 1,
      problem = {},
      code = "",
      boardSummary = "",
    } = req.body || {};

    if (!COACH_MODES.includes(mode)) {
      return res.status(400).json({ error: "Unknown coach mode" });
    }

    if (!process.env.AI_API_KEY) {
      return res.json({
        result: coachFallback(mode, problem, hintLevel),
        source: "built-in",
      });
    }

    const taskByMode = {
      hint: `Give hint level ${hintLevel} of 3. Level 1 is a gentle nudge toward the right pattern, level 2 names the key data structure or invariant, level 3 outlines the algorithm steps. Do not write the solution code.`,
      pattern:
        "Explain the underlying pattern and why it fits this problem, with a tiny example. Do not write the full solution.",
      review:
        "Review the student's code: point out bugs, missed edge cases, and one concrete improvement. Quote at most a line or two; do not rewrite the whole solution.",
      complexity:
        "Analyse the time and space complexity of the student's code and compare it with the target. Suggest how to improve if it falls short, without giving full code.",
      board:
        "The student sketched a plan on a whiteboard; its text/shapes summary is provided. Comment on whether the plan is on the right track and what is missing.",
      question:
        "Answer the student's question about this problem helpfully, guiding them rather than handing over a complete solution.",
    };

    const prompt = [
      "You are a DSA coach inside CodeTogether Practice. Be concise (under 180 words), encouraging, and never provide a complete solution.",
      `Problem: ${String(problem.title || "").slice(0, 120)} (${problem.pattern || ""}, ${problem.difficulty || ""})`,
      `Statement: ${String(problem.statement || "").slice(0, 1000)}`,
      `Target complexity: ${problem.targetComplexity || "n/a"}`,
      `Built-in hints: ${(problem.hints || []).join(" | ").slice(0, 1000)}`,
      code ? `Student code:\n${String(code).slice(0, 6000)}` : "Student code: (none yet)",
      boardSummary
        ? `Whiteboard summary:\n${String(boardSummary).slice(0, 2000)}`
        : "",
      question ? `Student question: ${String(question).slice(0, 500)}` : "",
      `Task: ${taskByMode[mode]}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });
    const fullText =
      result.response.candidates[0]?.content?.parts[0]?.text || "";

    if (!fullText) {
      return res.json({
        result: coachFallback(mode, problem, hintLevel),
        source: "built-in",
      });
    }
    res.json({ result: fullText, source: "gemini" });
  } catch (error) {
    console.error("Gemini coach error:", error.message);
    // Degrade to built-in hints instead of failing the panel.
    const { mode = "hint", problem = {}, hintLevel = 1 } = req.body || {};
    res.json({
      result: coachFallback(mode, problem, hintLevel),
      source: "built-in",
    });
  }
};
