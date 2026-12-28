import { Router } from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import {
  createQuestionValidation,
  getQuestionsValidation,
  getSingleQuestionValidation,
  // T-17
  generateQuestionDraftCoachValidation,
  //T-11
  searchQuestionsValidation,
  similarQuestionsValidation,
} from "../validation/question.validation.js";
import {
  createQuestionController,
  getQuestionsController,
  getSingleQuestionController,
  // T-17
  generateQuestionDraftCoachController,
} from "../controller/question.controller.js";

import {
  searchQuestionsController,
  findSimilarQuestionsController,
} from "../controller/search.controller.js";

export const questionRouter = Router();

// Protected by existing authentication middleware
questionRouter.use(authenticateUser);

// T-09: POST /api/questions
questionRouter.post("/", createQuestionValidation, createQuestionController);

// T-10: GET /api/questions
questionRouter.get("/", getQuestionsValidation, getQuestionsController);

// T-11: GET /api/questions/search
questionRouter.get("/search", searchQuestionsValidation, searchQuestionsController);

// T-11: GET /api/questions/:questionHash/similar
questionRouter.get(
  "/:questionHash/similar",
  similarQuestionsValidation,
  findSimilarQuestionsController,
);

// T-10: GET /api/questions/:questionHash
questionRouter.get(
  "/:questionHash",
  getSingleQuestionValidation,
  getSingleQuestionController,
);

// T-17: POST /api/questions/draft-coach
questionRouter.post(
  "/draft-coach",
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);
