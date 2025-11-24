import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import cors from "cors";
import { sessionMiddleware } from "./src/middlewares/session.middleware.js";
import authRoutes from "./src/routes/auth.routes.js";

// 환경 변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS 설정
const corsOptions = {
  origin: function (origin, callback) {
    // 개발 환경에서는 모든 origin 허용
    if (process.env.NODE_ENV === "development" || !process.env.NODE_ENV) {
      callback(null, true);
    } else {
      // 프로덕션 환경에서는 지정된 origin만 허용
      const allowedOrigins = process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(",")
        : [];
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("CORS 정책에 의해 차단되었습니다."));
      }
    }
  },
  credentials: true, // 쿠키를 포함한 요청 허용 (필수!)
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// 미들웨어 설정
app.use(express.json()); // JSON 요청 본문 파싱
app.use(cookieParser()); // 쿠키 파싱
app.use(sessionMiddleware); // 커스텀 세션 미들웨어

// 라우트 설정
app.use("/auth", authRoutes);

// 기본 라우트
app.get("/", (req, res) => {
  res.json({
    message: "Prisma 기반 커스텀 세션 인증 서버",
    endpoints: {
      register: "POST /auth/register",
      login: "POST /auth/login",
      logout: "POST /auth/logout",
      me: "GET /auth/me",
    },
  });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ error: "요청한 리소스를 찾을 수 없습니다." });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error("서버 오류:", err);
  res.status(500).json({ error: "서버 오류가 발생했습니다." });
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
  console.log(`환경: ${process.env.NODE_ENV || "development"}`);
});
