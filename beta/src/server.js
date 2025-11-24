import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import sessionMiddleware from "./middlewares/session.middleware.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 세션 미들웨어 (모든 요청에 적용)
app.use(sessionMiddleware);

// 라우트 설정
app.use("/auth", authRoutes);

// 기본 라우트
app.get("/", (req, res) => {
  res.json({
    message: "Express.js + Prisma + MySQL 커스텀 세션 인증 시스템",
    endpoints: {
      "GET /": "프로젝트 정보",
      "POST /auth/register": "회원가입",
      "POST /auth/login": "로그인 (세션 생성)",
      "POST /auth/logout": "로그아웃 (세션 삭제)",
      "GET /auth/me": "현재 사용자 정보 (인증 필요)",
    },
  });
});

// 에러 핸들링 미들웨어
app.use((err, req, res, next) => {
  console.error("에러 발생:", err);
  res.status(500).json({
    error: "서버 오류가 발생했습니다.",
  });
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
  console.log(`환경: ${process.env.NODE_ENV || "development"}`);
});

