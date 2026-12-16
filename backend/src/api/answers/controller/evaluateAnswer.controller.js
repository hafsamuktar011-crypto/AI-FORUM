import { StatusCodes } from "http-status-codes";
import { evaluateAnswerFitService } from "../services/evaluateAnswer.service.js";

export const evaluateAnswerController = async (req, res, next) => {
  try {
    const { questionHash, answerContent } = req.body;

    const evaluation = await evaluateAnswerFitService({
      questionHash,
      answerContent,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Answer evaluated successfully",
      data: evaluation,
    });
  } catch (error) {
    next(error);
  }
};