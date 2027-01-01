import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { getDocumentMetaController } from "../controller/rag.controller.js";
import { documentIdParamValidation } from "../validation/rag.validation.js";

const router = express.Router();
router.use(authenticateUser);

// GET /api/rag/documents/:documentId
router.get(
  "/:documentId",
  documentIdParamValidation,
  getDocumentMetaController,
);


export default router;
