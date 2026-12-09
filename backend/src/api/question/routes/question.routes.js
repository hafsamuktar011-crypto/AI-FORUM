import { Router } from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import {
  createQuestionValidation,
  getQuestionsValidation,
  getSingleQuestionValidation,
} from "../validation/question.validation.js";
import {
  createQuestionController,
  getQuestionsController,
  getSingleQuestionController,
} from "../controller/question.controller.js";

const router = Router();

// Protected by existing authentication middleware
router.use(authenticateUser);

// T-09: POST /api/questions
router.post("/", createQuestionValidation, createQuestionController);

// T-10: GET /api/questions
router.get("/", getQuestionsValidation, getQuestionsController);

// T-10: GET /api/questions/:questionHash
router.get(
  "/:questionHash",
  getSingleQuestionValidation,
  getSingleQuestionController
);

export default router;