import { safeExecute } from "../../../../db/config.js";
import { ai, GEMINI_EMBEDDING_MODEL } from "./gemini.service.js";

export function normalizeWhitespace(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

export function normalizeQuestionText({ title }) {
  return normalizeWhitespace(`${title || ""}`.normalize("NFKC").toLowerCase());
}

function validateEmbedding(embedding) {
  if (!Array.isArray(embedding) || embedding.length === 0) {
    throw new Error("Embedding must be a non-empty array");
  }
  if (!embedding.every((v) => typeof v === "number" && Number.isFinite(v))) {
    throw new Error("Embedding must contain only valid finite numbers");
  }
}

export async function generateQuestionEmbedding(sourceText, options = {}) {
  const { taskType = "RETRIEVAL_DOCUMENT" } = options;

  const result = await ai.models.embedContent({
    model: GEMINI_EMBEDDING_MODEL,
    contents: sourceText,
    config: {
      taskType,
    },
  });

  const values = result?.embedding?.values ?? result?.embeddings?.[0]?.values;

  if (!Array.isArray(values) || values.length === 0) {
    throw new Error("Gemini Embedding response does not contain values");
  }

  return {
    embedding: values,
  };
}

export async function storeQuestionVector({
  questionId,
  sourceText,
  embedding = [],
  status = "ready",
}) {
  if (status === "failed" || !Array.isArray(embedding) || embedding.length === 0) {
    const failedSql = `
      INSERT INTO question_vectors (question_id, source_text, embedding, status)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        source_text = VALUES(source_text),
        embedding = VALUES(embedding),
        status = VALUES(status),
        updated_at = CURRENT_TIMESTAMP
    `;

    await safeExecute(failedSql, [
      questionId,
      sourceText,
      JSON.stringify([]),
      "failed",
    ]);
    return;
  }

  validateEmbedding(embedding);
  const embeddingJson = JSON.stringify(embedding);

  const sql = `
    INSERT INTO question_vectors (question_id, source_text, embedding, status)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      source_text = VALUES(source_text),
      embedding = VALUES(embedding),
      status = VALUES(status),
      updated_at = CURRENT_TIMESTAMP
  `;

  await safeExecute(sql, [questionId, sourceText, embeddingJson, status]);
}