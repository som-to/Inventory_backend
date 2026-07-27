import { Router } from "express";
import {
  registerController,
  loginController,
} from "../controllers/auth.controller";

const router = Router();

// post /api/auth/register - create a regular user account
router.post("/register", registerController);

router.post("/login", loginController);

export default router;
