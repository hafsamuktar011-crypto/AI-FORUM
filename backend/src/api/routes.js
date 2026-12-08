import express from "express";
import questionRouter from "./question/routes/question.routes.js";

export const mainRouter = express.Router();

//Question routes
mainRouter.use("/questions", questionRouter);
