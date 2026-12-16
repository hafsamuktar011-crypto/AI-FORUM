import { Router } from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import {
  createQuestionValidation,
  getQuestionsValidation,
  getSingleQuestionValidation,
  // T-17
  generateQuestionDraftCoachValidation,
} from "../validation/question.validation.js";
import {
  createQuestionController,
  getQuestionsController,
  getSingleQuestionController,
  // T-17
  generateQuestionDraftCoachController,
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
  getSingleQuestionController,
);

// T-17: POST /api/questions/draft-coach
router.post(
  "/draft-coach",
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);

export default router;
ter;
