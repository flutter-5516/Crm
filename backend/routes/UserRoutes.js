import express from "express";
import { isAuth } from "../MiddleWares/isAuth.js";
import {
  CreateUser,
  GetAllUser,
  loginUser,
  LogOutUser,
  userProfile,
} from "../controllers/userController.js";

const router = express.Router();

router.post("/login", loginUser);

router.post("/create", isAuth, CreateUser);
router.get("/getUser", isAuth, GetAllUser);
router.post("/logout", isAuth, LogOutUser);

router.get("/profile/:id", isAuth, userProfile);

export default router;
