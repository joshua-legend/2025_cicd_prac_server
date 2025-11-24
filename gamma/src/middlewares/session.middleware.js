import { PrismaClient } from "@prisma/client";
import { generateSessionId } from "../utils/token.js";

const prisma = new PrismaClient();

/**
 * 세션 미들웨어를 초기화합니다.
 * req 객체에 createSession, getSession, destroySession 메서드를 추가합니다.
 */
export const sessionMiddleware = (req, res, next) => {
  /**
   * 새로운 세션을 생성하고 쿠키에 설정합니다.
   * @param {string} userId - 사용자 ID
   * @param {object} payload - 세션에 저장할 추가 데이터 (선택사항)
   * @returns {Promise<Session>} 생성된 세션 객체
   */
  req.createSession = async (userId, payload = {}) => {
    const sid = generateSessionId();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24시간 후 만료

    // 세션을 데이터베이스에 저장
    const session = await prisma.sessions.create({
      data: {
        id: sid,
        user_id: userId,
        data: payload,
        expires_at: expiresAt,
      },
    });

    // 쿠키 설정
    const isProduction = process.env.NODE_ENV === "production";
    const secure = process.env.COOKIE_SECURE === "true" || isProduction;

    res.cookie("sid", sid, {
      httpOnly: true,
      secure: secure,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 24시간 (밀리초)
    });

    return session;
  };

  /**
   * 현재 요청의 세션을 조회합니다.
   * @returns {Promise<Session|null>} 세션 객체 또는 null
   */
  req.getSession = async () => {
    const sid = req.cookies?.sid;
    if (!sid) {
      return null;
    }

    const session = await prisma.sessions.findUnique({
      where: { id: sid },
      include: { users: true },
    });

    // 세션이 없거나 만료된 경우
    if (!session || new Date(session.expires_at) < new Date()) {
      return null;
    }

    return session;
  };

  /**
   * 현재 세션을 삭제하고 쿠키를 제거합니다.
   * @returns {Promise<void>}
   */
  req.destroySession = async () => {
    const sid = req.cookies?.sid;
    if (sid) {
      // 데이터베이스에서 세션 삭제
      await prisma.sessions.deleteMany({
        where: { id: sid },
      });
    }

    // 쿠키 제거
    res.clearCookie("sid", {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
  };

  next();
};

