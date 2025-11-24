import prisma from "../prisma/client.js";
import { generateSessionId } from "../utils/token.js";
import dotenv from "dotenv";

dotenv.config();

const SESSION_COOKIE_NAME = "sid";
const SESSION_MAX_AGE = 1000 * 60 * 60 * 24; // 24시간 (밀리초)

/**
 * 세션 만료 시간 계산
 */
function getSessionExpiry() {
  const now = new Date();
  return new Date(now.getTime() + SESSION_MAX_AGE);
}

/**
 * 세션 미들웨어
 * 모든 요청에서 세션을 처리하고 req에 헬퍼 함수 추가
 */
export default async function sessionMiddleware(req, res, next) {
  // 세션 생성 헬퍼 함수
  req.createSession = async function (userId, payload = {}) {
    // 기존 세션 삭제 (로그인 시 세션 재발급 - 기존 sid 재사용 금지)
    await prisma.session.deleteMany({
      where: { userId: userId },
    });

    // 새 sid 생성
    const sid = generateSessionId();
    const expiresAt = getSessionExpiry();

    // DB에 세션 저장
    await prisma.session.create({
      data: {
        id: sid,
        userId: userId,
        data: payload ? JSON.stringify(payload) : null,
        expiresAt: expiresAt,
      },
    });

    // 쿠키 설정
    res.cookie(SESSION_COOKIE_NAME, sid, {
      httpOnly: true,
      secure: false, // 개발 환경
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE,
    });

    // req에 sid 저장
    this.sid = sid;

    return sid;
  };

  // 세션 조회 헬퍼 함수
  req.getSession = async function () {
    const sid = this.cookies?.[SESSION_COOKIE_NAME];

    if (!sid) {
      return null;
    }

    try {
      const session = await prisma.session.findUnique({
        where: { id: sid },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              createdAt: true,
            },
          },
        },
      });

      if (!session) {
        return null;
      }

      // 만료 확인
      if (new Date() > new Date(session.expiresAt)) {
        // 만료된 세션 삭제
        await prisma.session.delete({
          where: { id: sid },
        });
        res.clearCookie(SESSION_COOKIE_NAME);
        return null;
      }

      // 세션 데이터 파싱
      const sessionData = session.data ? JSON.parse(session.data) : {};

      return {
        id: session.id,
        userId: session.userId,
        user: session.user,
        data: sessionData,
        expiresAt: session.expiresAt,
        createdAt: session.createdAt,
      };
    } catch (error) {
      console.error("세션 조회 오류:", error);
      return null;
    }
  };

  // 세션 삭제 헬퍼 함수
  req.destroySession = async function () {
    const sid = this.cookies?.[SESSION_COOKIE_NAME];

    if (sid) {
      try {
        await prisma.session.delete({
          where: { id: sid },
        });
        res.clearCookie(SESSION_COOKIE_NAME);
        this.sid = null;
      } catch (error) {
        console.error("세션 삭제 오류:", error);
        throw error;
      }
    }
  };

  next();
}

