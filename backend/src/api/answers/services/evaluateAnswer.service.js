import { GoogleGenAI, Type } from "@google/genai";
import { safeExecute } from "../../../../db/config.js";
import { NotFoundError } from "../../../utils/errors/index.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const evaluateAnswerFitService = async ({ questionHash, answerContent }) => {
  const questions = await safeExecute(
    "SELECT question_id, title, content FROM questions WHERE question_hash = ?",
    [questionHash]
  );

  if (!questions || questions.length === 0) {
    throw new NotFoundError("Question not found");
  }

  const question = questions[0];

  const prompt = `
You are an academic teaching assistant evaluating how well a student's proposed answer fits a forum question.

Question Title: ${question.title}
Question Content: ${question.content}

Proposed Answer: ${answerContent}

Evaluate relevance, accuracy, and completeness:
- score: integer from 0 to 100
- isFit: true if the answer genuinely addresses the question (score >= 60), otherwise false
- feedback: concise 1-2 sentence explanation for the student
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isFit: {
            type: Type.BOOLEAN,
            description: "Whether the answer fits and addresses the question.",
          },
          score: {
            type: Type.INTEGER,
            description: "Fit score between 0 and 100.",
          },
          feedback: {
            type: Type.STRING,
            description: "Short, helpful feedback on how well the answer fits.",
          },
        },
        required: ["isFit", "score", "feedback"],
      },
    },
  });

  const evaluation = JSON.parse(response.text);

  return {
    question_hash: questionHash,
    question_title: question.title,
    ...evaluation,
  };
};