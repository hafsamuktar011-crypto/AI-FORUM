import { safeExecute } from "../../../../db/config.js";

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