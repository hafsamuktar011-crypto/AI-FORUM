import { body, param, query } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";

// T-09: POST /api/questions
export const createQuestionValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Question title is required")
    .isString()
    .withMessage("Question title must be a string")
    .isLength({ min: 5, max: 255 })
    .withMessage("Question title must be between 5 and 255 characters"),

  body("content")
    .trim()
    .notEmpty()
    .withMessage("Question content is required")
    .isString()
    .withMessage("Question content must be a string")
    .isLength({ min: 10 })
    .withMessage("Question content must be at least 10 characters"),

  validationErrorHandler,
];

// T-10: GET /api/questions
export const getQuestionsValidation = [
  query("search")
    .optional()
    .isString()
    .withMessage("Search must be a string")
    .trim(),

  query("mine")
    .optional()
    .isBoolean()
    .withMessage("Mine must be a boolean")
    .toBoolean(),

  validationErrorHandler,
];

// T-10: GET /api/questions/:questionHash
export const getSingleQuestionValidation = [
  param("questionHash")
    .trim()
    .isString()
    .withMessage("Question hash is required")
    .matches(/^[a-f0-9]{16}$/)
    .withMessage("Question hash must be a 16-character lowercase hex string"),

  validationErrorHandler,
];

// ==========================================
// T-17: POST /api/questions/draft-coach (My Task)
// ==========================================
export const generateQuestionDraftCoachValidation = [
  body("title")
    .optional({ nullable: true })
    .isString()
    .withMessage("Question title must be a string")
    .trim(),

  body("content")
    .trim()
    .notEmpty()
    .withMessage("Question content is required")
    .isString()
    .withMessage("Question content must be a string")
    .isLength({ min: 5 })
    .withMessage("Question content must be at least 5 characters"),

  validationErrorHandler,
];
