import { safeExecute } from "../../../../db/config.js";
import {
  BadRequestError,
  NotFoundError,
} from "../../../utils/errors/index.js";

export const createAnswerService = async ({
  questionHash,
  userId,
  content,
}) => {

  // Step 1: Find the question using its hash
  const questionSql = `
    SELECT question_id
    FROM questions
    WHERE question_hash = ?
    LIMIT 1
  `;

  const questionResult = await safeExecute(questionSql, [
    questionHash,
  ]);

  const questionRows =
    Array.isArray(questionResult) && Array.isArray(questionResult[0])
      ? questionResult[0]
      : questionResult;

  // Step 2: Check whether the question exists
  if (!questionRows || questionRows.length === 0) {
    throw new NotFoundError("Question not found");
  }

  const questionId = questionRows[0].question_id;

  // Step 3: Insert the answer into the database
  const insertSql = `
    INSERT INTO answers (question_id, user_id, content)
    VALUES (?, ?, ?)
  `;

  let insertResult;

  try {
    insertResult = await safeExecute(insertSql, [
      questionId,
      userId,
      content,
    ]);
  } catch (error) {
    if (error?.code === "ER_NO_REFERENCED_ROW_2") {
      throw new BadRequestError("User does not exist.");
    }

    throw error;
  }

  const rawInsert = Array.isArray(insertResult)
    ? insertResult[0]
    : insertResult;

  // Step 4: Return the created answer
  return {
    answer: {
      id: rawInsert.insertId,
      questionId,
      userId,
      content,
    },
  };
};