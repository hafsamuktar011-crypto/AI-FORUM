import { StatusCodes } from "http-status-codes";
import {
  createQuestionWithVectorService,
  getQuestionsService,
  getSingleQuestionService,
} from "../services/question.service.js";
// T-17: POST /api/questions/draft-coach
import { generateQuestionDraftCoachService } from "../services/geminiTextCoach.service.js";

// T-09: POST /api/questions
export const createQuestionController = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    // Supports req.user.id or req.user.userId from your existing authentication middleware
    const userId = req.user.id ?? req.user.userId;
    console.log("req.user:", req.user);
    console.log("req.body:", req.body);
    const result = await createQuestionWithVectorService({
      userId,
      title,
      content,
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Question posted successfully.",
      data: result.question,
    });
  } catch (error) {
    return next(error);
  }
};

// T-10: GET /api/questions
export const getQuestionsController = async (req, res, next) => {
  try {
    const userId = req.user.id ?? req.user.userId;

    const result = await getQuestionsService({
      search: req.query.search,
      mine: req.query.mine,
      userId,
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Questions fetched successfully.",
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

// T-10: GET /api/questions/:questionHash
export const getSingleQuestionController = async (req, res, next) => {
  try {
    const { questionHash } = req.params;
    const result = await getSingleQuestionService({ questionHash });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Question fetched successfully.",
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

// T-17: POST /api/questions/draft-coach
export const generateQuestionDraftCoachController = async (req, res, next) => {
  try {
    const { title = "", content } = req.body;

    const result = await generateQuestionDraftCoachService({
      title,
      content,
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Draft suggestions generated",
      data: {
        tips: result.tips,
        feedback: result.feedback,
        suggestions: result.suggestions,
      },
    });
  } catch (error) {
    return next(error);
  }
};