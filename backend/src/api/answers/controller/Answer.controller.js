import { StatusCodes } from "http-status-codes";

export const createAnswerController = async (req, res) => {
  const { questionHash, content } = req.body;

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Answer received successfully",
    data: {
      questionHash,
      content,
    },
  });
};