import crypto from "crypto";
import { safeExecute } from "../../../../db/config.js";
import { BadRequestError, NotFoundError } from "../../../utils/errors/index.js";
import {
  normalizeQuestionText,
  generateQuestionEmbedding,
  storeQuestionVector,
} from "./vector.service.js";

const generateQuestionHash = () => crypto.randomBytes(8).toString("hex");

// T-09: Create Question & Auto-Embed
export const createQuestionWithVectorService = async ({
  userId,
  title,
  content,
}) => {
  const insertQuestionSql =
    "INSERT INTO questions (question_hash, user_id, title, content) VALUES (?, ?, ?, ?)";

  const questionHash = generateQuestionHash();
  let questionResult;

  try {
    questionResult = await safeExecute(insertQuestionSql, [
      questionHash,
      userId,
      title,
      content,
    ]);
  } catch (error) {
    if (error?.code === "ER_NO_REFERENCED_ROW_2") {
      throw new BadRequestError("User does not exist.");
    }
    throw error;
  }

  const rawInsert = Array.isArray(questionResult)
    ? questionResult[0]
    : questionResult;
  const questionId = rawInsert.insertId;

  const creationResult = {
    id: questionId,
    questionHash,
    title,
    content,
    userId,
  };

  const sourceText = normalizeQuestionText({ title });

  try {
    const embeddingResult = await generateQuestionEmbedding(sourceText, {
      taskType: "RETRIEVAL_DOCUMENT",
      questionId: creationResult.id,
    });

    await storeQuestionVector({
      questionId: creationResult.id,
      sourceText,
      embedding: embeddingResult.embedding,
      status: "ready",
    });
  } catch (error) {
    console.error(
      "Failed to generate/store vector for question:",
      questionId,
      error
    );

    await storeQuestionVector({
      questionId: creationResult.id,
      sourceText,
      embedding: [],
      status: "failed",
    }).catch((e) => console.error("Failed to save failed vector status:", e));
  }

  return {
    question: creationResult,
  };
};

// Filter builder for T-10 List Questions
const buildQuestionFilter = (filters = {}) => {
  const conditions = [];
  const params = [];

  if (filters.search && String(filters.search).trim() !== "") {
    conditions.push("(q.title LIKE ? OR q.content LIKE ?)");
    const searchTerm = `%${String(filters.search).trim()}%`;
    params.push(searchTerm, searchTerm);
  }

  const isMine = filters.mine === true || filters.mine === "true";
  if (isMine && filters.userId) {
    conditions.push("q.user_id = ?");
    params.push(filters.userId);
  }

  if (conditions.length === 0) {
    return { whereClause: "", params };
  }

  return {
    whereClause: `WHERE ${conditions.join(" AND ")}`,
    params,
  };
};

// T-10: List Questions
export const getQuestionsService = async (filters = {}) => {
  const normalizedLimit = 100;
  const { whereClause, params } = buildQuestionFilter(filters);

  const listSQL = `
    SELECT
      q.question_id AS id,
      q.question_hash AS questionHash,
      q.title,
      q.content,
      q.created_at AS createdAt,
      q.updated_at AS updatedAt,
      u.user_id AS userId,
      u.first_name AS firstName,
      u.last_name AS lastName,
      COUNT(DISTINCT a.answer_id) AS answerCount
    FROM questions q
    INNER JOIN users u ON u.user_id = q.user_id
    LEFT JOIN answers a ON a.question_id = q.question_id
    ${whereClause}
    GROUP BY
      q.question_id,
      q.question_hash,
      q.title,
      q.content,
      q.created_at,
      q.updated_at,
      u.user_id,
      u.first_name,
      u.last_name
    ORDER BY q.created_at DESC
    LIMIT ?
  `;

  const execResult = await safeExecute(listSQL, [...params, normalizedLimit]);
  const rows =
    Array.isArray(execResult) && Array.isArray(execResult[0])
      ? execResult[0]
      : execResult;

  return {
    data: rows.map((question) => ({
      id: question.id,
      questionHash: question.questionHash,
      title: question.title,
      content: question.content,
      answerCount: Number(question.answerCount) || 0,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
      author: {
        id: question.userId,
        firstName: question.firstName,
        lastName: question.lastName,
      },
    })),
    meta: {
      limit: normalizedLimit,
      total: rows.length,
      sortBy: "newest",
      sortOrder: "desc",
    },
  };
};

// T-10: Get Single Question Details
export const getSingleQuestionService = async ({ questionHash }) => {
  const normalizedLimit = 100;

  const questionSql = `
    SELECT
      q.question_id AS id,
      q.question_hash AS questionHash,
      q.title,
      q.content,
      q.created_at AS createdAt,
      q.updated_at AS updatedAt,
      u.user_id AS userId,
      u.first_name AS firstName,
      u.last_name AS lastName,
      COUNT(DISTINCT a.answer_id) AS answerCount
    FROM questions q
    INNER JOIN users u ON u.user_id = q.user_id
    LEFT JOIN answers a ON a.question_id = q.question_id
    WHERE q.question_hash = ?
    GROUP BY
      q.question_id,
      q.question_hash,
      q.title,
      q.content,
      q.created_at,
      q.updated_at,
      u.user_id,
      u.first_name,
      u.last_name
    LIMIT 1
  `;

  const qExec = await safeExecute(questionSql, [questionHash]);
  const questionRows =
    Array.isArray(qExec) && Array.isArray(qExec[0]) ? qExec[0] : qExec;

  if (!questionRows || questionRows.length === 0) {
    throw new NotFoundError("Question not found");
  }

  const question = questionRows[0];

  const answerSql = `
    SELECT
      a.answer_id AS id,
      a.content,
      a.created_at AS createdAt,
      a.updated_at AS updatedAt,
      au.user_id AS userId,
      au.first_name AS firstName,
      au.last_name AS lastName
    FROM answers a
    INNER JOIN users au ON au.user_id = a.user_id
    WHERE a.question_id = ?
    ORDER BY a.created_at ASC
    LIMIT ?
  `;

  const aExec = await safeExecute(answerSql, [question.id, normalizedLimit]);
  const answers =
    Array.isArray(aExec) && Array.isArray(aExec[0]) ? aExec[0] : aExec;

  return {
    question: {
      id: question.id,
      questionHash: question.questionHash,
      title: question.title,
      content: question.content,
      answerCount: Number(question.answerCount) || 0,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
      author: {
        id: question.userId,
        firstName: question.firstName,
        lastName: question.lastName,
      },
    },
    answers: answers.map((answer) => ({
      id: answer.id,
      content: answer.content,
      createdAt: answer.createdAt,
      updatedAt: answer.updatedAt,
      author: {
        id: answer.userId,
        firstName: answer.firstName,
        lastName: answer.lastName,
      },
    })),
    answersMeta: {
      limit: normalizedLimit,
      total: answers.length,
    },
  };
};