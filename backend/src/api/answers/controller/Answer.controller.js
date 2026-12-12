import { StatusCodes } from "http-status-codes";
import { createAnswerService } from "../services/answer.service.js";

export const createAnswerController = async (req, res, next) => {
  try {
    // Get data from the request
    const { questionHash, content } = req.body;

    // Get the logged-in user's ID
    const userId = req.user?.id ?? req.user?.userId;

    // Call the service to save the answer
    const result = await createAnswerService({
      questionHash,
      userId,
      content,
    });

    // Send the response
    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Answer created successfully",
      data: result.answer,
    });
  } catch (error) {
    next(error);
  }
};