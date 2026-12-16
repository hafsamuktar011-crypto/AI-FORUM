import { Router } from "express";
import { authenticateUser } from "../../../middleware/authentication.js";

import { createAnswerController } from "../controller/Answer.controller.js";
import { createAnswerValidation } from "../validation/Answer.validation.js";

export const answerRouter = Router();

// Protect answer routes
answerRouter.use(authenticateUser);

// T-12: POST /api/answers
answerRouter.post(
  "/",
  createAnswerValidation,
  createAnswerController
);