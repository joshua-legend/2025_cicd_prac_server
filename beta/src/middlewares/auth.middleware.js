import prisma from "../prisma/client.js";

/**
 * 인증 미들웨어
 * 보호된 라우트에서 사용
 * 쿠키의 sid로 세션 조회 후 req.user 주입
 */
export async function requireAuth(req, res, next) {
  const sid = req.cookies?.sid;

  // sid가 없으면 401
  if (!sid) {
    return res.status(401).json({
      error: "인증이 필요합니다.",
    });
  }

  try {
    // 세션 조회
    const session = await prisma.session.findUnique({
      where: { id: sid },
      include: {
        user: true,
      },
    });

    // 세션이 없으면 401
    if (!session) {
      return res.status(401).json({
        error: "유효하지 않은 세션입니다.",
      });
    }

    // 세션 만료 확인
    if (new Date() > new Date(session.expiresAt)) {
      // 만료된 세션 삭제
      await prisma.session.delete({
        where: { id: sid },
      });
      res.clearCookie("sid");
      return res.status(401).json({
        error: "세션이 만료되었습니다.",
      });
    }

    // 유저 정보를 req.user에 주입
    req.user = session.user;
    req.sid = sid;

    next();
  } catch (error) {
    console.error("인증 미들웨어 오류:", error);
    return res.status(500).json({
      error: "서버 오류가 발생했습니다.",
    });
  }
}

