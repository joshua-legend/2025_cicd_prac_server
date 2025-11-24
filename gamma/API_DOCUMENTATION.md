# API 문서

## 목차
1. [개요](#개요)
2. [인증 방식](#인증-방식)
3. [기본 URL](#기본-url)
4. [API 엔드포인트](#api-엔드포인트)
5. [에러 처리](#에러-처리)
6. [프론트엔드 통합 가이드](#프론트엔드-통합-가이드)

---

## 개요

이 백엔드 API는 **Prisma 기반 커스텀 세션 인증 시스템**을 제공합니다.

- **세션 관리**: MySQL 데이터베이스에 세션 저장
- **쿠키 기반 인증**: HTTP-only 쿠키를 통한 세션 ID 전달
- **보안**: bcrypt를 사용한 비밀번호 해싱

---

## 인증 방식

### 세션 기반 인증 (Opaque Token Session)

이 API는 **express-session을 사용하지 않는** 커스텀 세션 인증 방식을 사용합니다.

#### 작동 원리

1. **로그인 시**:
   - 서버가 고유한 세션 ID(sid)를 생성
   - 세션 ID를 MySQL 데이터베이스에 저장
   - 세션 ID를 **HTTP-only 쿠키**로 클라이언트에 전송

2. **인증이 필요한 요청 시**:
   - 브라우저가 자동으로 쿠키에 포함된 세션 ID를 전송
   - 서버가 세션 ID를 검증하고 사용자 정보를 조회

#### 쿠키 설정

- **이름**: `sid`
- **httpOnly**: `true` (JavaScript 접근 불가, XSS 공격 방지)
- **secure**: 배포 환경에서 `true` (HTTPS에서만 전송)
- **sameSite**: `"lax"` (CSRF 공격 방지)
- **maxAge**: 24시간

#### 중요 사항

⚠️ **프론트엔드에서 쿠키를 직접 조작할 필요가 없습니다.**
- 브라우저가 자동으로 쿠키를 관리합니다
- `credentials: 'include'` 옵션만 설정하면 됩니다

---

## 기본 URL

```
http://localhost:3000
```

프로덕션 환경의 경우 백엔드 팀에 문의하세요.

---

## API 엔드포인트

### 1. 회원가입

사용자 계정을 생성합니다.

**엔드포인트**: `POST /auth/register`

**요청 헤더**:
```
Content-Type: application/json
```

**요청 본문**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "홍길동"
}
```

**요청 필드**:
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| email | string | ✅ | 이메일 주소 (유효한 이메일 형식) |
| password | string | ✅ | 비밀번호 (최소 6자 이상) |
| name | string | ✅ | 사용자 이름 |

**성공 응답** (201 Created):
```json
{
  "message": "회원가입이 완료되었습니다.",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**에러 응답**:

- **400 Bad Request**: 필수 필드 누락 또는 유효성 검증 실패
```json
{
  "error": "이메일, 비밀번호, 이름은 필수입니다."
}
```

- **409 Conflict**: 이미 등록된 이메일
```json
{
  "error": "이미 등록된 이메일입니다."
}
```

---

### 2. 로그인

사용자 인증 및 세션 생성

**엔드포인트**: `POST /auth/login`

**요청 헤더**:
```
Content-Type: application/json
```

**요청 본문**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**요청 필드**:
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| email | string | ✅ | 이메일 주소 |
| password | string | ✅ | 비밀번호 |

**성공 응답** (200 OK):
```json
{
  "message": "로그인 성공",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**중요**: 로그인 성공 시 서버가 `sid` 쿠키를 자동으로 설정합니다. 이후 요청에서 브라우저가 자동으로 이 쿠키를 전송합니다.

**에러 응답**:

- **400 Bad Request**: 필수 필드 누락
```json
{
  "error": "이메일과 비밀번호는 필수입니다."
}
```

- **401 Unauthorized**: 잘못된 이메일 또는 비밀번호
```json
{
  "error": "이메일 또는 비밀번호가 올바르지 않습니다."
}
```

---

### 3. 로그아웃

현재 세션을 종료합니다.

**엔드포인트**: `POST /auth/logout`

**요청 헤더**:
```
Content-Type: application/json
Cookie: sid=<session_id>
```

**요청 본문**: 없음

**성공 응답** (200 OK):
```json
{
  "message": "로그아웃되었습니다."
}
```

**에러 응답**: 없음 (항상 성공)

**참고**: 로그아웃 후 서버가 쿠키를 삭제합니다.

---

### 4. 현재 사용자 정보 조회

인증된 사용자의 정보를 반환합니다.

**엔드포인트**: `GET /auth/me`

**요청 헤더**:
```
Cookie: sid=<session_id>
```

**요청 본문**: 없음

**성공 응답** (200 OK):
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**에러 응답**:

- **401 Unauthorized**: 세션이 없거나 만료됨
```json
{
  "error": "인증이 필요합니다. 세션이 없습니다."
}
```

또는

```json
{
  "error": "인증이 필요합니다. 세션이 만료되었습니다."
}
```

---

## 에러 처리

### HTTP 상태 코드

| 코드 | 의미 | 설명 |
|------|------|------|
| 200 | OK | 요청 성공 |
| 201 | Created | 리소스 생성 성공 |
| 400 | Bad Request | 잘못된 요청 (유효성 검증 실패) |
| 401 | Unauthorized | 인증 필요 또는 인증 실패 |
| 404 | Not Found | 리소스를 찾을 수 없음 |
| 409 | Conflict | 리소스 충돌 (예: 중복 이메일) |
| 500 | Internal Server Error | 서버 오류 |

### 에러 응답 형식

모든 에러 응답은 다음 형식을 따릅니다:

```json
{
  "error": "에러 메시지"
}
```

---

## 프론트엔드 통합 가이드

### 1. Fetch API 사용 예시

#### 회원가입
```javascript
const register = async (email, password, name) => {
  const response = await fetch('http://localhost:3000/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // 쿠키 포함 필수
    body: JSON.stringify({ email, password, name }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error);
  }
  
  return data;
};
```

#### 로그인
```javascript
const login = async (email, password) => {
  const response = await fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // 쿠키 포함 필수
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error);
  }
  
  return data;
};
```

#### 로그아웃
```javascript
const logout = async () => {
  const response = await fetch('http://localhost:3000/auth/logout', {
    method: 'POST',
    credentials: 'include', // 쿠키 포함 필수
  });

  const data = await response.json();
  return data;
};
```

#### 현재 사용자 정보 조회
```javascript
const getCurrentUser = async () => {
  const response = await fetch('http://localhost:3000/auth/me', {
    method: 'GET',
    credentials: 'include', // 쿠키 포함 필수
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error);
  }
  
  return data.user;
};
```

### 2. Axios 사용 예시

```javascript
import axios from 'axios';

// Axios 인스턴스 생성
const api = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: true, // 쿠키 자동 포함
  headers: {
    'Content-Type': 'application/json',
  },
});

// 회원가입
const register = async (email, password, name) => {
  const { data } = await api.post('/auth/register', {
    email,
    password,
    name,
  });
  return data;
};

// 로그인
const login = async (email, password) => {
  const { data } = await api.post('/auth/login', {
    email,
    password,
  });
  return data;
};

// 로그아웃
const logout = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};

// 현재 사용자 정보 조회
const getCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data.user;
};
```

### 3. React 예시

```jsx
import { useState, useEffect } from 'react';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 앱 시작 시 현재 사용자 정보 확인
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('http://localhost:3000/auth/me', {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('인증 확인 실패:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email, password) => {
    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        return { success: true };
      } else {
        const data = await response.json();
        return { success: false, error: data.error };
      }
    } catch (error) {
      return { success: false, error: '네트워크 오류가 발생했습니다.' };
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:3000/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      setUser(null);
    } catch (error) {
      console.error('로그아웃 실패:', error);
    }
  };

  if (loading) {
    return <div>로딩 중...</div>;
  }

  return (
    <div>
      {user ? (
        <div>
          <p>안녕하세요, {user.name}님!</p>
          <button onClick={handleLogout}>로그아웃</button>
        </div>
      ) : (
        <LoginForm onLogin={handleLogin} />
      )}
    </div>
  );
}
```

### 4. 중요 설정

#### CORS 설정 (백엔드에서 처리)

프론트엔드와 백엔드가 다른 도메인에서 실행되는 경우, 백엔드에서 CORS를 설정해야 합니다. 백엔드 팀에 문의하세요.

#### 쿠키 설정

모든 API 요청에 `credentials: 'include'` (Fetch) 또는 `withCredentials: true` (Axios)를 설정해야 합니다.

```javascript
// Fetch API
fetch(url, {
  credentials: 'include',
});

// Axios
axios.get(url, {
  withCredentials: true,
});
```

---

## 세션 만료 처리

세션은 **24시간 후 자동 만료**됩니다. 만료된 세션으로 요청을 보내면 `401 Unauthorized` 응답을 받게 됩니다.

프론트엔드에서 세션 만료를 감지하고 로그인 페이지로 리다이렉트하는 예시:

```javascript
// API 요청 래퍼 함수
const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: 'include',
  });

  // 세션 만료 감지
  if (response.status === 401) {
    // 로그인 페이지로 리다이렉트
    window.location.href = '/login';
    throw new Error('세션이 만료되었습니다.');
  }

  return response;
};
```

---

## 데이터베이스 스키마

참고용 데이터베이스 스키마입니다.

### users 테이블
| 필드 | 타입 | 설명 |
|------|------|------|
| id | Int | 사용자 ID (Primary Key, Auto Increment) |
| email | String | 이메일 (Unique) |
| password | String | 해싱된 비밀번호 |
| name | String? | 사용자 이름 (Nullable) |
| created_at | DateTime | 생성 일시 |

### sessions 테이블
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String | 세션 ID (Primary Key) |
| user_id | Int | 사용자 ID (Foreign Key) |
| data | Json? | 추가 세션 데이터 (Optional) |
| expires_at | DateTime | 만료 일시 |
| created_at | DateTime | 생성 일시 |

---

## 문의

API 사용 중 문제가 발생하거나 질문이 있으시면 백엔드 팀에 문의하세요.

---

**문서 버전**: 1.0.0  
**최종 업데이트**: 2024-01-01

