import { apiClient } from "../core/api.client.js";

/** Fetch a question and its answers by the public question hash. */
export async function getSingleQuestion(questionHash) {
  const response = await apiClient.get(
    `/api/questions/${encodeURIComponent(questionHash)}`,
  );

  return response.data;
}
