// Live API implementation. Uncomment these functions to use the backend.
import { apiClient } from "../core/api.client.js";

export async function assessAnswerFit(questionHash, answerContent) {
  const response = await apiClient.post("/api/answers/evaluate", {
    questionHash,
    answerContent,
  });
  return response.data.data;
}

export async function postAnswer(questionHash, content) {
  const response = await apiClient.post("/api/answers", {
    questionHash,
    content,
  });
  return response.data.data?.answer ?? response.data.data;
}
