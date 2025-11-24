import express from "express";
import {
  register,
  login,
  logout,
  me,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

// 회원가입
router.post("/register", register);

// 로그인
router.post("/login", login);

// 로그아웃
router.post("/logout", logout);

// 현재 사용자 정보 조회 (인증 필요)
router.get("/me", requireAuth, me);

export default router;

