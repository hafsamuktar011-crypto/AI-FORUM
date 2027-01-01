import { StatusCodes } from "http-status-codes";
import { getDocumentMetaService } from "../service/rag.service.js";

export const getDocumentMetaController = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    const data = await getDocumentMetaService(documentId, req.user.id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Document fetched successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};
