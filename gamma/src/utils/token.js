import crypto from "crypto";

/**
 * 세션 ID를 생성합니다.
 * crypto.randomBytes를 사용하여 32바이트의 랜덤 값을 hex 문자열로 변환합니다.
 * @returns {string} 64자리 hex 문자열 세션 ID
 */
export const generateSessionId = () => {
  return crypto.randomBytes(32).toString("hex");
};

