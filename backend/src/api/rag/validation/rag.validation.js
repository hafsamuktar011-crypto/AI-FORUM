import { param } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";

export const documentIdParamValidation = [
  param("documentId")
    .isInt({ min: 1 })
    .withMessage("Document ID must be a positive integer")
    .toInt(),
  validationErrorHandler,
];
