import { body } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";

export const createAnswerValidation = [
  body("questionHash")
    .trim()
    .notEmpty()
    .withMessage("Question hash is required"),
    
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Answer content is required")
    .isString()
    .withMessage("Answer must be text"),

  validationErrorHandler,
];

export const evaluateAnswerValidation = [
  body("questionHash")
    .trim()
    .notEmpty()
    .withMessage("Question hash is required")
    .isString()
    .withMessage("Question hash must be a string")
    .isLength({ min: 16, max: 16 })
    .withMessage("Question hash must be 16 characters"),

  body("answerContent")
    .trim()
    .notEmpty()
    .withMessage("Answer content is required")
    .isString()
    .withMessage("Answer content must be text"),

  validationErrorHandler,
];