import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * 사용자 등록
 * POST /auth/register
 */
export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // 입력 검증
    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ error: "이메일, 비밀번호, 이름은 필수입니다." });
    }

    // 이메일 형식 검증 (간단한 검증)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res
        .status(400)
        .json({ error: "유효하지 않은 이메일 형식입니다." });
    }

    // 비밀번호 길이 검증
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "비밀번호는 최소 6자 이상이어야 합니다." });
    }

    // 중복 이메일 확인
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ error: "이미 등록된 이메일입니다." });
    }

    // 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(password, 10);

    // 사용자 생성
    const user = await prisma.users.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
      select: {
        id: true,
        email: true,
        name: true,
        created_at: true,
      },
    });

    res.status(201).json({
      message: "회원가입이 완료되었습니다.",
      user,
    });
  } catch (error) {
    console.error("회원가입 오류:", error);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
};

/**
 * 사용자 로그인
 * POST /auth/login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 입력 검증
    if (!email || !password) {
      return res.status(400).json({ error: "이메일과 비밀번호는 필수입니다." });
    }

    // 사용자 조회
    const user = await prisma.users.findUnique({
      where: { email },
    });

    if (!user) {
      return res
        .status(401)
        .json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
    }

    // 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res
        .status(401)
        .json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
    }

    // 새로운 세션 생성 (기존 세션 재사용하지 않음)
    await req.createSession(user.id, {});

    // 사용자 정보 반환 (비밀번호 제외)
    const userInfo = {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.created_at,
    };

    res.json({
      message: "로그인 성공",
      user: userInfo,
    });
  } catch (error) {
    console.error("로그인 오류:", error);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
};

/**
 * 사용자 로그아웃
 * POST /auth/logout
 */
export const logout = async (req, res) => {
  try {
    await req.destroySession();
    res.json({ message: "로그아웃되었습니다." });
  } catch (error) {
    console.error("로그아웃 오류:", error);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
};

/**
 * 현재 로그인한 사용자 정보 조회
 * GET /auth/me
 * requireAuth 미들웨어를 통과한 후 호출됩니다.
 */
export const me = async (req, res) => {
  try {
    // requireAuth 미들웨어에서 req.user에 할당된 사용자 정보 반환
    res.json({
      user: req.user,
    });
  } catch (error) {
    console.error("사용자 정보 조회 오류:", error);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
};
