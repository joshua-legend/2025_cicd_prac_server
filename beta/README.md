# Express.js + Prisma + MySQL 세션 학습 프로젝트

Express.js, Prisma, MySQL을 사용한 세션 관리 학습 프로젝트입니다.

## 프로젝트 구조

```
beta/
├── src/
│   ├── app.js              # Express 앱 메인 파일
│   ├── routes/
│   │   └── auth.js         # 인증/세션 라우트
│   ├── middleware/
│   │   └── session.js      # 세션 미들웨어 설정
│   └── prisma/
│       └── client.js       # Prisma 클라이언트
├── prisma/
│   └── schema.prisma       # Prisma 스키마
├── docker-compose.yml      # MySQL Docker 설정
├── .env                    # 환경 변수
└── package.json
```

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Docker로 MySQL 실행

```bash
docker-compose up -d
```

### 3. Prisma 클라이언트 생성

```bash
npm run prisma:generate
```

### 4. 데이터베이스 마이그레이션

```bash
npm run prisma:migrate
```

### 5. 서버 실행

```bash
npm run dev
```

또는

```bash
npm start
```

## API 엔드포인트

- `GET /` - 프로젝트 정보 및 엔드포인트 목록
- `GET /auth` - 세션 상태 확인
- `GET /auth/session` - 현재 세션 정보 조회
- `POST /auth/register` - 회원가입
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "name": "사용자 이름"
  }
  ```
- `POST /auth/login` - 로그인 (세션 생성)
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- `POST /auth/logout` - 로그아웃 (세션 삭제)

## 환경 변수

`.env` 파일에 다음 변수들을 설정하세요:

- `DATABASE_URL`: MySQL 데이터베이스 연결 URL
- `SESSION_SECRET`: 세션 암호화를 위한 시크릿 키
- `PORT`: 서버 포트 (기본값: 3000)
- `NODE_ENV`: 환경 설정 (development/production)

## 세션 학습 포인트

1. **세션 생성**: 로그인 시 `req.session`에 사용자 정보 저장
2. **세션 확인**: `req.session.userId`로 인증 상태 확인
3. **세션 삭제**: `req.session.destroy()`로 세션 제거
4. **쿠키 설정**: `httpOnly`, `secure`, `sameSite` 옵션으로 보안 강화

## Prisma Studio

데이터베이스 데이터를 시각적으로 확인하려면:

```bash
npm run prisma:studio
```

## 주의사항

- 프로덕션 환경에서는 반드시 `.env` 파일의 `SESSION_SECRET`을 강력한 랜덤 문자열로 변경하세요.
- HTTPS 환경에서는 `session.js`의 `secure: true` 옵션을 활성화하세요.

