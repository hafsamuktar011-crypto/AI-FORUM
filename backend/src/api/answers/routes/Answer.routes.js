import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import {
  createAnswerValidation,
  evaluateAnswerValidation,
} from "../validation/answer.validation.js";
import { createAnswerController } from "../controller/Answer.controller.js";
import { evaluateAnswerController } from "../controller/evaluateAnswer.controller.js";

export const answerRouter = express.Router();

answerRouter.post(
  "/",
  authenticateUser,
  createAnswerValidation,
  createAnswerController
);

answerRouter.post(
  "/evaluate",
  authenticateUser,
  evaluateAnswerValidation,
  evaluateAnswerController
);