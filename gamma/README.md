# Prisma 기반 커스텀 세션 인증 백엔드

Express.js, Prisma, MySQL을 기반으로 한 커스텀 세션 인증 시스템입니다.

## 📋 목차

- [프로젝트 개요](#프로젝트-개요)
- [기술 스택](#기술-스택)
- [프로젝트 구조](#프로젝트-구조)
- [아키텍처](#아키텍처)
- [시작하기](#시작하기)
- [API 문서](#api-문서)

## 🎯 프로젝트 개요

이 프로젝트는 **express-session을 사용하지 않는** 커스텀 세션 인증 시스템을 구현합니다.

### 주요 특징

- ✅ **Prisma 세션 테이블 기반 인증**: MySQL 데이터베이스에 세션 저장
- ✅ **Opaque Token Session**: 세션 ID만 쿠키에 저장 (사용자 데이터 저장 안 함)
- ✅ **보안 강화**: HTTP-only 쿠키, bcrypt 비밀번호 해싱
- ✅ **세션 만료 관리**: 데이터베이스에서 세션 만료 시간 관리

## 🛠 기술 스택

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: MySQL
- **인증**: 커스텀 세션 인증 (express-session 미사용)
- **보안**: bcryptjs, cookie-parser

## 📁 프로젝트 구조

```
gamma/
├── src/
│   ├── prisma/
│   │   └── schema.prisma          # Prisma 스키마 (User, Session 모델)
│   ├── middlewares/
│   │   ├── session.middleware.js  # 세션 관리 미들웨어
│   │   └── auth.middleware.js     # 인증 미들웨어 (requireAuth)
│   ├── controllers/
│   │   └── auth.controller.js     # 인증 컨트롤러 (register, login, logout, me)
│   ├── routes/
│   │   └── auth.routes.js         # 인증 라우트 정의
│   └── utils/
│       └── token.js               # 세션 ID 생성 유틸리티
├── server.js                      # Express 서버 진입점
├── package.json
└── .env.example
```

## 🏗 아키텍처

### 세션 인증 흐름

```
1. 로그인
   ┌─────────┐
   │ Client  │ POST /auth/login
   └────┬────┘
        │
        ▼
   ┌─────────┐
   │ Server  │ 1. 비밀번호 검증
   └────┬────┘ 2. 세션 ID 생성 (crypto.randomBytes)
        │     3. MySQL에 세션 저장
        │     4. 쿠키에 세션 ID 설정
        ▼
   ┌─────────┐
   │ MySQL   │ sessions 테이블에 저장
   └─────────┘

2. 인증이 필요한 요청
   ┌─────────┐
   │ Client  │ GET /auth/me (쿠키 자동 포함)
   └────┬────┘
        │
        ▼
   ┌─────────┐
   │ Server  │ 1. 쿠키에서 세션 ID 읽기
   └────┬────┘ 2. MySQL에서 세션 조회
        │     3. 만료 여부 검사
        │     4. 사용자 정보 조회
        ▼
   ┌─────────┐
   │ MySQL   │ 세션 및 사용자 정보 조회
   └─────────┘
```

### 데이터베이스 스키마

#### users 테이블
```prisma
model users {
  id         Int        @id @default(autoincrement())
  email      String     @unique
  password   String
  name       String?
  created_at DateTime   @default(now())
  sessions   sessions[]
}
```

#### sessions 테이블
```prisma
model sessions {
  id         String   @id
  user_id    Int
  data       Json?
  expires_at DateTime
  created_at DateTime @default(now())
  users      users    @relation(...)
}
```

### 미들웨어 구조

#### 1. session.middleware.js
`req` 객체에 세션 관리 메서드를 추가합니다:

- `req.createSession(userId, payload)`: 새 세션 생성 및 쿠키 설정
- `req.getSession()`: 현재 세션 조회
- `req.destroySession()`: 세션 삭제 및 쿠키 제거

#### 2. auth.middleware.js
인증이 필요한 라우트를 보호합니다:

- `requireAuth`: 쿠키에서 세션 ID 읽기 → 세션 검증 → `req.user`에 사용자 정보 할당

### API 엔드포인트

| 메서드 | 경로 | 설명 | 인증 필요 |
|--------|------|------|----------|
| POST | `/auth/register` | 회원가입 | ❌ |
| POST | `/auth/login` | 로그인 | ❌ |
| POST | `/auth/logout` | 로그아웃 | ❌ |
| GET | `/auth/me` | 현재 사용자 정보 | ✅ |

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.example`을 참고하여 `.env` 파일을 생성하세요:

```env
DATABASE_URL="mysql://user:password@localhost:3306/database_name"
PORT=3000
NODE_ENV=development
COOKIE_SECURE=false
```

### 3. Prisma 설정

```bash
# Prisma Client 생성
npx prisma generate --schema=src/prisma/schema.prisma

# 데이터베이스 마이그레이션
npx prisma migrate dev --schema=src/prisma/schema.prisma
```

### 4. 서버 실행

```bash
# 개발 모드 (자동 재시작)
npm run dev

# 프로덕션 모드
npm start
```

서버는 기본적으로 `http://localhost:3000`에서 실행됩니다.

## 📚 API 문서

상세한 API 문서는 [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)를 참고하세요.

### 빠른 시작 예시

#### 회원가입
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"홍길동"}'
```

#### 로그인
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"user@example.com","password":"password123"}'
```

#### 현재 사용자 정보 조회
```bash
curl -X GET http://localhost:3000/auth/me \
  -b cookies.txt
```

## 🔒 보안 특징

### 쿠키 보안 설정

- **httpOnly**: `true` - JavaScript 접근 불가 (XSS 방지)
- **secure**: 배포 환경에서 `true` - HTTPS에서만 전송
- **sameSite**: `"lax"` - CSRF 공격 방지
- **maxAge**: 24시간 - 세션 만료 시간

### 비밀번호 보안

- **bcrypt**: 비밀번호 해싱 (salt rounds: 10)
- 평문 비밀번호는 데이터베이스에 저장되지 않음

### 세션 보안

- **Opaque Token**: 세션 ID만 쿠키에 저장
- 사용자 데이터나 암호화된 정보는 쿠키에 저장하지 않음
- 매 로그인마다 새로운 세션 ID 발급 (기존 세션 재사용 안 함)

## 🧪 개발 도구

### Prisma Studio

데이터베이스 데이터를 시각적으로 확인할 수 있습니다:

```bash
npx prisma studio --schema=src/prisma/schema.prisma
```

## 📝 주요 구현 사항

### express-session 미사용

이 프로젝트는 `express-session`을 사용하지 않고, Prisma를 통해 직접 세션을 관리합니다:

- 세션 데이터는 MySQL `sessions` 테이블에 저장
- 세션 ID는 `crypto.randomBytes(32).toString("hex")`로 생성
- 쿠키에는 세션 ID만 저장

### 세션 만료 관리

- 세션 만료 시간은 데이터베이스의 `expires_at` 필드로 관리
- 만료된 세션은 자동으로 삭제됨
- 세션 조회 시 만료 여부를 확인

## 🤝 기여

프로젝트 개선 제안이나 버그 리포트는 이슈로 등록해주세요.

## 📄 라이선스

ISC

---

**문서 버전**: 1.0.0

