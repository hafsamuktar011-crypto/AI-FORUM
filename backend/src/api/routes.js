import express from "express";
import { questionRouter } from "./question/routes/question.routes.js";
import { answerRouter } from "./answers/routes/Answer.routes.js";
import { authRouter } from "./auth/routes/auth.route.js";

export const mainRouter = express.Router();

//Auth routes
mainRouter.use("/auth", authRouter);

//Question routes
mainRouter.use("/questions", questionRouter);

// Answer routes
mainRouter.use("/answers", answerRouter);
