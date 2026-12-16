import express from "express";
import questionRouter from "./question/routes/question.routes.js";
import { answerRouter } from "./answers/routes/Answer.routes.js";

export const mainRouter = express.Router();

//Question routes
mainRouter.use("/questions", questionRouter);

// Answer routes
mainRouter.use("/answers", answerRouter);