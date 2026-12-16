import { StatusCodes } from "http-status-codes";
import { createAnswerService } from "../services/answer.service.js";

export const createAnswerController = async (req, res, next) => {
  try {
    const { questionHash, content } = req.body;
    const userId = req.user.id;

    const newAnswer = await createAnswerService({
      questionHash,
      content,
      userId,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Answer created successfully",
      data: newAnswer,
    });
  } catch (error) {
    next(error);
  }
};