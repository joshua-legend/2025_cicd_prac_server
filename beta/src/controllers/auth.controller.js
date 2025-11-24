import prisma from "../prisma/client.js";
import bcrypt from "bcryptjs";

/**
 * 회원가입
 */
export async function register(req, res) {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "이메일과 비밀번호를 입력해주세요.",
      });
    }

    // 비밀번호 해시화
    const hashedPassword = await bcrypt.hash(password, 10);

    // 사용자 생성
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
      },
    });

    res.status(201).json({
      message: "회원가입 성공",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        error: "이미 존재하는 이메일입니다.",
      });
    }
    console.error("회원가입 오류:", error);
    res.status(500).json({
      error: "서버 오류가 발생했습니다.",
    });
  }
}

/**
 * 로그인
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "이메일과 비밀번호를 입력해주세요.",
      });
    }

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        error: "이메일 또는 비밀번호가 올바르지 않습니다.",
      });
    }

    // 비밀번호 확인
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        error: "이메일 또는 비밀번호가 올바르지 않습니다.",
      });
    }

    // 세션 생성 (기존 세션 삭제 후 새 세션 생성)
    const sid = await req.createSession(user.id, {
      email: user.email,
      name: user.name,
    });

    res.json({
      message: "로그인 성공",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      sid: sid,
    });
  } catch (error) {
    console.error("로그인 오류:", error);
    res.status(500).json({
      error: "서버 오류가 발생했습니다.",
    });
  }
}

/**
 * 로그아웃
 */
export async function logout(req, res) {
  try {
    await req.destroySession();
    res.json({
      message: "로그아웃 성공",
    });
  } catch (error) {
    console.error("로그아웃 오류:", error);
    res.status(500).json({
      error: "로그아웃 중 오류가 발생했습니다.",
    });
  }
}

/**
 * 현재 인증된 사용자 정보 조회
 */
export async function me(req, res) {
  try {
    // requireAuth 미들웨어를 통해 req.user가 주입됨
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    console.error("사용자 정보 조회 오류:", error);
    res.status(500).json({
      error: "서버 오류가 발생했습니다.",
    });
  }
}

