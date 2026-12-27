import { safeExecute } from "../../../../db/config.js";
import { cosineSimilarity } from "../../../utils/similarity.js";
import {
    generateQuestionEmbedding,
    normalizeWhitespace,
} from "./vector.service.js";

const DEFAULT_K = 5;
const DEFAULT_THRESHOLD = 0.7;

// Read every question that has a ready embedding
export const getReadyVectors = async () => {
    const sql = `
    SELECT
        q.question_id AS id,
        q.question_hash AS questionHash,
        q.title,
        q.content,
        q.created_at AS createdAt,
        qv.embedding
    FROM question_vectors qv
    INNER JOIN questions q ON q.question_id = qv.question_id
    WHERE qv.status = 'ready'
`;

    const execResult = await safeExecute(sql, []);
    const rows =
        Array.isArray(execResult) && Array.isArray(execResult[0])
            ? execResult[0]
            : execResult;

    return rows.map((row) => ({
        ...row,
        embedding:
            typeof row.embedding === "string"
                ? JSON.parse(row.embedding)
                : row.embedding,
    }));
};

// Score every row against the query vector, keep the best matches
export const rankBySimilarity = ({
    queryVector,
    rows,
    k,
    threshold,
    excludeId = null,
}) => {
    return rows
        .filter((row) => row.id !== excludeId)
        .map((row) => ({
            id: row.id,
            questionHash: row.questionHash,
            title: row.title,
            content: row.content,
            createdAt: row.createdAt,
            score: Number(cosineSimilarity(queryVector, row.embedding).toFixed(4)),
        }))
        .filter((item) => item.score >= threshold)
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
};