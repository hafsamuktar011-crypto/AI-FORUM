import { apiClient } from "../core/api.client.js";

/** Ask the API to evaluate how relevant an answer draft is to a question. */
export async function assessAnswerFit(questionHash, answerText) {
  const response = await apiClient.post(
    `/api/questions/${encodeURIComponent(questionHash)}/answer-fit`,
    { answerText },
  );

  return response.data;
}



// Create an answer for the specified question. */
export async function postAnswer(questionId, content) {
  const response = await apiClient.post("/api/answers", {
    questionId,
    content,
  });

  return response.data;
}


