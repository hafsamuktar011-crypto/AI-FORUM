import express from "express";
import {
  registerController,
  loginController,
} from "../controller/auth.controller.js";
import {
  registerValidation,
  loginValidation,
} from "../validation/auth.validation.js";

export const authRouter = express.Router();

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and get token
 * @access Public
 */
authRouter.post("/login", loginValidation, loginController);
authRouter.post("/register", registerValidation, registerController);
