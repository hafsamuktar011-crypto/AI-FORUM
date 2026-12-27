import { StatusCodes } from "http-status-codes";
import {
    searchQuestionsService,
    findSimilarQuestionsService,
} from "../services/search.service.js";

// T-11: GET /api/questions/search
export const searchQuestionsController = async (req, res, next) => {
    try {
        const { q, k, threshold } = req.query;

        const result = await searchQuestionsService({ q, k, threshold });

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Search completed successfully.",
            ...result,
        });
    } catch (error) {
        return next(error);
    }
};

// T-11: GET /api/questions/:questionHash/similar
export const findSimilarQuestionsController = async (req, res, next) => {
    try {
        const { questionHash } = req.params;
        const { k, threshold } = req.query;

        const result = await findSimilarQuestionsService({
            questionHash,
            k,
            threshold,
        });

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Similar questions fetched successfully.",
            ...result,
        });
    } catch (error) {
        return next(error);
    }
};