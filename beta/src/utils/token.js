import crypto from "crypto";

/**
 * 세션 ID (sid) 생성
 * Opaque Token - 순수 랜덤 토큰 (암호화 없음)
 */
export function generateSessionId() {
  return crypto.randomBytes(32).toString("hex");
}

