import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `
You are an AI programming forum coach.
Review a user's draft question for clarity, formatting, and completeness (such as problem statement, code snippets, error messages, and reproduction steps).
Return ONLY valid JSON with this exact structure:
{
  "feedback": "Overall assessment of the draft",
  "suggestions": ["Improvement suggestion 1", "Improvement suggestion 2"],
  "tips": ["Short tip 1", "Short tip 2"]
}
`.trim();

function parseCoachResponse(rawText) {
  const cleaned = (rawText || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    const tips = Array.isArray(parsed.tips)
      ? parsed.tips.map((item) => String(item).trim()).filter(Boolean)
      : Array.isArray(parsed.suggestions)
        ? parsed.suggestions.map((item) => String(item).trim()).filter(Boolean)
        : [];

    const suggestions = Array.isArray(parsed.suggestions)
      ? parsed.suggestions.map((item) => String(item).trim()).filter(Boolean)
      : tips;

    const feedback =
      typeof parsed.feedback === "string" && parsed.feedback.trim()
        ? parsed.feedback.trim()
        : "Draft reviewed successfully.";

    return { feedback, suggestions, tips };
  } catch {
    const lines = cleaned
      .split("\n")
      .map((line) => line.replace(/^[-*•\d.)]+\s*/, "").trim())
      .filter(Boolean);

    return {
      feedback: cleaned || "Draft reviewed successfully.",
      suggestions: lines,
      tips: lines,
    };
  }
}

export async function generateQuestionDraftCoachService({ title = "", content }) {
  const prompt = [
    title ? `Draft Title: ${title}` : "Draft Title: (optional / not provided)",
    `Draft Content:\n${content}`,
  ].join("\n\n");

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
    },
  });

  return parseCoachResponse(response.text);
}