# Step 09: 프론트엔드 연동

> 이 스텝에서는 백엔드 API와 프론트엔드를 연동합니다.

## 학습 목표

- [ ] CORS 설정
- [ ] 프론트엔드 환경변수 변경
- [ ] API 엔드포인트 검증
- [ ] 통합 테스트

---

## 1. CORS 설정

### 1.1 CORS란?

Cross-Origin Resource Sharing (CORS)는 브라우저가 다른 도메인의 리소스에 접근하는 것을 제어하는 보안 메커니즘입니다.

```
Frontend: http://localhost:3000
Backend:  http://localhost:8080

→ Origin이 다르므로 CORS 설정 필요
```

### 1.2 WebConfig 설정

```kotlin
// src/main/kotlin/com/booklog/config/WebConfig.kt

package com.booklog.config

import org.springframework.context.annotation.Configuration
import org.springframework.web.servlet.config.annotation.CorsRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

@Configuration
class WebConfig : WebMvcConfigurer {

    override fun addCorsMappings(registry: CorsRegistry) {
        registry.addMapping("/api/**")
            // 허용할 Origin
            .allowedOrigins(
                "http://localhost:3000",      // Next.js 개발 서버
                "http://127.0.0.1:3000"
            )
            // 허용할 HTTP 메서드
            .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
            // 허용할 헤더
            .allowedHeaders("*")
            // 인증 정보 포함 허용
            .allowCredentials(true)
            // preflight 캐시 시간
            .maxAge(3600)
    }
}
```

### 1.3 Security에서 CORS 활성화

```kotlin
// SecurityConfig.kt에 추가

@Bean
fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
    return http
        .cors { }  // CORS 활성화
        .csrf { it.disable() }
        // ... 기존 설정
        .build()
}
```

---

## 2. 프론트엔드 환경 설정

### 2.1 .env.local 수정

```bash
# frontend/.env.local

# Mock API에서 실제 백엔드로 변경
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 2.2 API 클라이언트 확인

기존 프론트엔드 API 클라이언트(`lib/api/client.ts`)가 환경 변수를 사용하도록 설정되어 있습니다:

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';
```

---

## 3. API 엔드포인트 매핑 검증

### 3.1 엔드포인트 비교표

| Frontend Mock API | Backend API | 상태 |
|-------------------|-------------|------|
| POST /api/auth/request-otp | POST /api/auth/request-otp | ✅ |
| POST /api/auth/verify-otp | POST /api/auth/verify-otp | ✅ |
| POST /api/groups | POST /api/groups | ✅ |
| POST /api/groups/join | POST /api/groups/join | ✅ |
| GET /api/groups/my | GET /api/groups/my | ✅ |
| GET /api/groups/{id} | GET /api/groups/{id} | ✅ |
| GET /api/books/search | GET /api/books/search | ✅ |
| POST /api/reading-logs | POST /api/reading-logs | ✅ |
| PUT /api/reading-logs/{id} | PUT /api/reading-logs/{id} | ✅ |
| GET /api/reading-logs/my | GET /api/reading-logs/my | ✅ |
| GET /api/groups/{id}/reading-logs | GET /api/groups/{id}/reading-logs | ✅ |
| GET /api/groups/{id}/votes/candidates | GET /api/groups/{id}/votes/candidates | ✅ |
| POST /api/groups/{id}/votes | POST /api/groups/{id}/votes | ✅ |
| DELETE /api/groups/{id}/votes/{bookId} | DELETE /api/groups/{id}/votes/{bookId} | ✅ |
| POST /api/posts | POST /api/posts | ✅ |
| GET /api/posts/{id} | GET /api/posts/{id} | ✅ |
| GET /api/groups/{id}/posts | GET /api/groups/{id}/posts | ✅ |

### 3.2 응답 포맷 확인

프론트엔드가 기대하는 응답 구조와 백엔드 응답이 일치하는지 확인:

```typescript
// Frontend expects
interface User {
  id: string;
  email: string;
  createdAt: string;
}

// Backend returns
data class UserResponse(
    val id: String,      // UUID.toString()
    val email: String,
    val createdAt: String  // LocalDateTime.toString()
)
```

---

## 4. 통합 테스트

### 4.1 백엔드 서버 실행

```bash
cd backend
./gradlew bootRun
```

### 4.2 프론트엔드 서버 실행

```bash
cd frontend
pnpm dev
```

### 4.3 테스트 시나리오

1. **로그인 테스트**
   - 이메일 입력 → OTP 요청
   - 콘솔에서 OTP 확인
   - OTP 입력 → 로그인 성공
   - 토큰 저장 확인

2. **모임 테스트**
   - 모임 생성
   - 초대 코드로 참여
   - 모임 목록 확인

3. **독서 기록 테스트**
   - 책 검색
   - 독서 기록 생성
   - 기록 수정
   - 그룹에 공유

4. **투표 테스트**
   - 후보 등록
   - 투표하기
   - 투표 취소
   - 득표 순 정렬 확인

5. **게시글 테스트**
   - 게시글 작성
   - 독후감 작성 (책 연결)
   - 게시글 수정/삭제

---

## 5. 문제 해결

### 5.1 CORS 에러

```
Access to fetch at 'http://localhost:8080/api/...' from origin
'http://localhost:3000' has been blocked by CORS policy
```

**해결**: WebConfig CORS 설정 확인

### 5.2 401 Unauthorized

**확인 사항**:
1. Authorization 헤더에 Bearer 토큰 포함 여부
2. 토큰 만료 여부
3. SecurityConfig의 permitAll 경로 설정

### 5.3 날짜/시간 포맷 불일치

```kotlin
// ISO 8601 형식으로 통일
val createdAt: String = localDateTime.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
// 결과: "2024-01-15T10:30:00"
```

### 5.4 UUID 형식 에러

프론트엔드에서 UUID 문자열 전송 시:
```typescript
const groupId = "550e8400-e29b-41d4-a716-446655440000";
```

백엔드에서 UUID로 변환:
```kotlin
@PathVariable id: UUID  // 자동 변환
// 또는
UUID.fromString(request.groupId)
```

---

## 6. 프로덕션 준비

### 6.1 환경별 설정 분리

```yaml
# application-local.yml (개발)
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/booklog

# application-prod.yml (운영)
spring:
  datasource:
    url: ${DATABASE_URL}
```

### 6.2 Docker 설정

```dockerfile
# Dockerfile
FROM eclipse-temurin:17-jdk-alpine as build
WORKDIR /app
COPY . .
RUN ./gradlew build -x test

FROM eclipse-temurin:17-jre-alpine
COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 6.3 환경 변수

```bash
# 프로덕션 환경 변수
DATABASE_URL=jdbc:mysql://host:3306/booklog
DB_USERNAME=prod_user
DB_PASSWORD=secure_password
JWT_SECRET=production-256-bit-secret-key
```

---

## 최종 확인 사항

- [ ] CORS 설정 완료
- [ ] 프론트엔드 환경 변수 변경
- [ ] 모든 API 엔드포인트 동작 확인
- [ ] 로그인 → 모임 → 기록 → 투표 → 게시글 플로우 테스트
- [ ] 에러 응답 포맷 일치 확인
- [ ] 인증 토큰 처리 확인

---

## 축하합니다! 🎉

Book-Log 백엔드 API 서버 구축을 완료했습니다.

### 완성된 기능

1. **인증 시스템**: 이메일 OTP + JWT
2. **모임 관리**: 생성, 참여, 멤버 관리
3. **책 검색**: Google Books API 연동
4. **독서 기록**: CRUD + 그룹 공유
5. **투표 시스템**: 다음 책 투표
6. **게시판**: 게시글/독후감

### 배운 개념

- Spring Boot 프로젝트 구조
- JPA Entity와 Repository 패턴
- Service 계층과 트랜잭션
- JWT 인증과 Spring Security
- REST API 설계
- 외부 API 연동
- 예외 처리와 에러 응답
- 테스트 코드 작성

### 다음 도전

- Redis로 OTP 관리 개선
- 이메일 발송 서비스 연동
- 알림 기능 추가
- 성능 최적화 (캐싱, 인덱스)
- CI/CD 파이프라인 구축
- 모니터링 및 로깅 시스템
