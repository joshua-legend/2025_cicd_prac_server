import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * 인증이 필요한 라우트를 보호하는 미들웨어입니다.
 * 쿠키에서 sid를 읽어 세션을 조회하고, 유효한 경우 req.user에 사용자 정보를 할당합니다.
 * 세션이 없거나 만료된 경우 401 Unauthorized를 반환합니다.
 */
export const requireAuth = async (req, res, next) => {
  try {
    const sid = req.cookies?.sid;
    
    if (!sid) {
      return res.status(401).json({ error: "인증이 필요합니다. 세션이 없습니다." });
    }

    // 세션 조회
    const session = await prisma.sessions.findUnique({
      where: { id: sid },
      include: { users: true },
    });

    if (!session) {
      return res.status(401).json({ error: "인증이 필요합니다. 유효하지 않은 세션입니다." });
    }

    // 만료 여부 검사
    if (new Date(session.expires_at) < new Date()) {
      // 만료된 세션 삭제
      await prisma.sessions.delete({ where: { id: sid } });
      return res.status(401).json({ error: "인증이 필요합니다. 세션이 만료되었습니다." });
    }

    // 사용자 정보 조회
    const user = await prisma.users.findUnique({
      where: { id: session.user_id },
      select: {
        id: true,
        email: true,
        name: true,
        created_at: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "인증이 필요합니다. 사용자를 찾을 수 없습니다." });
    }

    // req.user에 사용자 정보 할당
    req.user = user;
    next();
  } catch (error) {
    console.error("인증 미들웨어 오류:", error);
    return res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
};

