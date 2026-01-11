# CLAUDE.md

이 파일은 Claude Code가 백엔드 프로젝트 작업 시 참고하는 가이드입니다.

## Communication

사용자는 백엔드 개발을 공부하는 프론트엔드 개발자입니다.
모든 코드 작성 시 **교육적인 설명**을 함께 제공해주세요.

- 각 파일의 역할과 목적 설명
- 코드 블록별 동작 원리 설명
- Spring Boot / Kotlin 관련 개념 설명
- 프론트엔드 개념과 비교하여 설명 (가능한 경우)

## Project Overview

**독서 경험 기반 모임 앱**의 백엔드 API 서버

사람들이 책을 어디까지, 왜 읽었는지를 모임 단위로 기록·공유하고 다음에 읽을 책을 합의하는 독서 경험 중심 웹앱.

### Core Features (MVP)

- **인증**: 이메일 OTP 기반 로그인
- **독서 경험 기록**: 읽는 중/중단/완독 상태, 진행도(페이지/%), 한 줄 메모
- **모임 기반 공유**: 모든 기록은 Group 단위로만 공유 (개인 공개 피드 없음)
- **다음 책 합의**: 후보 등록 → 좋아요 투표 → 최다 득표 강조

## Tech Stack

| Category        | Technology                              |
| --------------- | --------------------------------------- |
| Language        | Kotlin                                  |
| Framework       | Spring Boot 3.x                         |
| Build Tool      | Gradle (Kotlin DSL)                     |
| Database        | MySQL 8.x                               |
| ORM             | Spring Data JPA                         |
| Authentication  | JWT + Spring Security                   |
| API Docs        | SpringDoc OpenAPI (Swagger)             |
| Testing         | JUnit 5, MockK, Spring Boot Test        |

## Development Commands

```bash
# 개발 서버 실행
./gradlew bootRun

# 빌드
./gradlew build

# 테스트
./gradlew test

# 린트 (ktlint)
./gradlew ktlintCheck

# 포맷팅
./gradlew ktlintFormat
```

## Project Structure

```
src/
├── main/
│   ├── kotlin/com/booklog/
│   │   ├── BookLogApplication.kt        # 애플리케이션 진입점
│   │   ├── config/                       # 설정 클래스들
│   │   │   ├── SecurityConfig.kt         # Spring Security 설정
│   │   │   ├── JwtConfig.kt              # JWT 설정
│   │   │   └── WebConfig.kt              # CORS 등 웹 설정
│   │   ├── domain/                       # 도메인 엔티티
│   │   │   ├── user/
│   │   │   ├── group/
│   │   │   ├── book/
│   │   │   ├── readinglog/
│   │   │   ├── vote/
│   │   │   └── post/
│   │   ├── api/                          # REST API 컨트롤러
│   │   │   ├── auth/
│   │   │   ├── group/
│   │   │   ├── book/
│   │   │   ├── readinglog/
│   │   │   ├── vote/
│   │   │   └── post/
│   │   ├── service/                      # 비즈니스 로직
│   │   └── common/                       # 공통 유틸리티
│   │       ├── exception/                # 예외 처리
│   │       └── response/                 # API 응답 포맷
│   └── resources/
│       ├── application.yml               # 애플리케이션 설정
│       └── application-local.yml         # 로컬 개발 설정
└── test/                                 # 테스트 코드
```

## Core Entities (Frontend와 동일)

```kotlin
// User
data class User(
    val id: String,
    val email: String,
    val createdAt: LocalDateTime
)

// Group
data class Group(
    val id: String,
    val name: String,
    val inviteCode: String,
    val createdBy: String,
    val createdAt: LocalDateTime
)

// Book
enum class BookSource { KYOBO, GOOGLE }

data class Book(
    val id: String,
    val title: String,
    val author: String,
    val isbn: String,
    val thumbnailUrl: String,
    val source: BookSource
)

// ReadingLog
enum class ReadingStatus { READING, STOPPED, FINISHED }
enum class ProgressType { PAGE, PERCENT }

data class ReadingLog(
    val id: String,
    val userId: String,
    val groupId: String,
    val bookId: String,
    val status: ReadingStatus,
    val progressValue: Int,
    val progressType: ProgressType,
    val memo: String,
    val updatedAt: LocalDateTime
)

// Vote
data class Vote(
    val id: String,
    val groupId: String,
    val bookId: String,
    val userId: String,
    val createdAt: LocalDateTime
)

// Post
enum class PostType { REVIEW, GENERAL }

data class Post(
    val id: String,
    val groupId: String,
    val userId: String,
    val bookId: String?,
    val type: PostType,
    val title: String,
    val content: String,  // JSON (Novel editor content)
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime
)
```

## API Endpoints

### Auth
```
POST /api/auth/request-otp   - OTP 요청
POST /api/auth/verify-otp    - OTP 검증 및 로그인
```

### Groups
```
POST   /api/groups           - 모임 생성
POST   /api/groups/join      - 모임 참여 (초대 코드)
GET    /api/groups/my        - 내 모임 목록
GET    /api/groups/{id}      - 모임 상세
```

### Books
```
GET    /api/books/search     - 책 검색 (외부 API)
GET    /api/books/{id}       - 책 상세
```

### ReadingLogs
```
POST   /api/reading-logs                    - 독서 기록 생성
PUT    /api/reading-logs/{id}               - 독서 기록 수정
GET    /api/reading-logs/my                 - 내 독서 기록 목록
GET    /api/groups/{id}/reading-logs        - 그룹 독서 기록 목록
POST   /api/reading-logs/{id}/share         - 그룹에 공유
```

### Votes
```
GET    /api/groups/{id}/votes/candidates    - 투표 후보 목록
POST   /api/groups/{id}/votes               - 투표하기
DELETE /api/groups/{id}/votes/{bookId}      - 투표 취소
```

### Posts
```
POST   /api/posts                           - 게시글 작성
GET    /api/posts/my                        - 내 게시글 목록
GET    /api/groups/{id}/posts               - 그룹 게시글 목록
GET    /api/posts/{id}                      - 게시글 상세
PUT    /api/posts/{id}                      - 게시글 수정
DELETE /api/posts/{id}                      - 게시글 삭제
```

## Conventions

### Package Naming
- `com.booklog.domain.{entity}` - 도메인별 패키지
- 각 도메인 패키지 내: `entity`, `repository`, `dto`

### Class Naming
- Entity: `User`, `Group`, `Book`
- Repository: `UserRepository`, `GroupRepository`
- Service: `UserService`, `GroupService`
- Controller: `UserController`, `GroupController`
- DTO: `CreateUserRequest`, `UserResponse`

### API Response Format
```kotlin
// 성공 응답
data class ApiResponse<T>(
    val data: T,
    val message: String? = null
)

// 에러 응답
data class ApiError(
    val message: String,
    val code: String? = null
)
```

## Git Commit Guide

커밋 메시지는 한글로 작성합니다.

```
<type>: <한글 설명>

Types:
- feat:     새 기능
- fix:      버그 수정
- docs:     문서 변경
- style:    포맷팅 (코드 변경 없음)
- refactor: 리팩토링
- test:     테스트 추가/수정
- chore:    빌드, 설정 파일 변경
```

## Frontend Integration

프론트엔드 프로젝트 위치: `../frontend`

백엔드 완성 후 프론트엔드의 `NEXT_PUBLIC_API_URL` 환경 변수를 백엔드 서버 주소로 변경하면 연동됩니다.

```env
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```
