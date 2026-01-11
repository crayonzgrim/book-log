# Backend Development Guide

> 프론트엔드 개발자를 위한 Kotlin + Spring Boot 백엔드 개발 학습 가이드

이 문서는 단계별로 백엔드 개발을 학습하며 Book-Log 앱의 API 서버를 구축하는 과정을 안내합니다.

---

## 목차

1. [사전 준비](#1-사전-준비)
2. [프로젝트 생성](#2-프로젝트-생성)
3. [프로젝트 구조 이해하기](#3-프로젝트-구조-이해하기)
4. [첫 번째 API 만들기](#4-첫-번째-api-만들기)
5. [데이터베이스 연동](#5-데이터베이스-연동)
6. [JPA Entity 만들기](#6-jpa-entity-만들기)
7. [Repository 패턴 이해하기](#7-repository-패턴-이해하기)
8. [Service 계층 만들기](#8-service-계층-만들기)
9. [인증 시스템 구축](#9-인증-시스템-구축)
10. [에러 핸들링](#10-에러-핸들링)
11. [테스트 작성하기](#11-테스트-작성하기)

---

## 1. 사전 준비

### 필요한 도구 설치

#### 1.1 JDK 17 이상

```bash
# macOS (Homebrew)
brew install openjdk@17

# 환경 변수 설정 (~/.zshrc 또는 ~/.bash_profile에 추가)
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export PATH="$JAVA_HOME/bin:$PATH"

# 설치 확인
java -version
```

#### 1.2 IntelliJ IDEA (권장)

- [IntelliJ IDEA Community Edition](https://www.jetbrains.com/idea/download/) 다운로드
- Kotlin과 Spring Boot 개발에 최적화된 IDE

#### 1.3 MySQL

```bash
# macOS (Homebrew)
brew install mysql
brew services start mysql

# MySQL 접속 (초기 비밀번호 없음)
mysql -u root

# 데이터베이스 및 사용자 생성
CREATE DATABASE booklog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'booklog'@'localhost' IDENTIFIED BY 'booklog123';
GRANT ALL PRIVILEGES ON booklog.* TO 'booklog'@'localhost';
FLUSH PRIVILEGES;
```

#### 1.4 Docker (선택사항)

MySQL을 Docker로 실행할 수도 있습니다:

```bash
docker run --name booklog-db \
  -e MYSQL_DATABASE=booklog \
  -e MYSQL_USER=booklog \
  -e MYSQL_PASSWORD=booklog123 \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -p 3306:3306 \
  -d mysql:8
```

---

## 2. 프로젝트 생성

### 2.1 Spring Initializr 사용

1. [start.spring.io](https://start.spring.io) 접속
2. 다음 설정 선택:
   - **Project**: Gradle - Kotlin
   - **Language**: Kotlin
   - **Spring Boot**: 3.3.x (최신 안정 버전)
   - **Group**: com.booklog
   - **Artifact**: backend
   - **Packaging**: Jar
   - **Java**: 17

3. Dependencies 추가:
   - Spring Web
   - Spring Data JPA
   - MySQL Driver
   - Spring Security
   - Validation
   - Spring Boot DevTools

4. "Generate" 클릭하여 다운로드

### 2.2 프로젝트 초기 설정

다운로드한 zip 파일을 `book-log/backend` 폴더에 압축 해제

```bash
cd /path/to/book-log/backend
./gradlew build  # 의존성 다운로드 및 빌드 테스트
```

---

## 3. 프로젝트 구조 이해하기

### 3.1 Gradle 프로젝트 구조

```
backend/
├── build.gradle.kts          # 의존성 및 빌드 설정 (package.json과 유사)
├── settings.gradle.kts       # 프로젝트 설정
├── gradlew                   # Gradle Wrapper (npx와 유사)
├── src/
│   ├── main/
│   │   ├── kotlin/           # 소스 코드
│   │   └── resources/        # 설정 파일 (public 폴더와 유사)
│   └── test/                 # 테스트 코드
```

### 3.2 프론트엔드와 비교

| Frontend (Next.js) | Backend (Spring Boot) | 역할 |
|-------------------|----------------------|-----|
| `package.json` | `build.gradle.kts` | 의존성 관리 |
| `node_modules/` | `.gradle/`, `build/` | 의존성 저장소 |
| `npm run dev` | `./gradlew bootRun` | 개발 서버 |
| `src/app/api/` | `src/main/kotlin/api/` | API 라우트 |
| `.env.local` | `application.yml` | 환경 설정 |
| `types/` | `domain/` | 타입/엔티티 정의 |

### 3.3 build.gradle.kts 설명

```kotlin
plugins {
    // Spring Boot 플러그인 - 프로젝트 실행 및 빌드 지원
    id("org.springframework.boot") version "3.3.0"

    // 의존성 관리 플러그인
    id("io.spring.dependency-management") version "1.1.5"

    // Kotlin JVM 플러그인
    kotlin("jvm") version "1.9.24"

    // Spring 관련 Kotlin 플러그인 (의존성 주입 지원)
    kotlin("plugin.spring") version "1.9.24"

    // JPA Entity 지원
    kotlin("plugin.jpa") version "1.9.24"
}

dependencies {
    // Spring Boot 스타터 (필요한 모든 의존성 자동 포함)
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-validation")

    // Kotlin 지원
    implementation("com.fasterxml.jackson.module:jackson-module-kotlin")
    implementation("org.jetbrains.kotlin:kotlin-reflect")

    // 데이터베이스
    runtimeOnly("com.mysql:mysql-connector-j")

    // 테스트
    testImplementation("org.springframework.boot:spring-boot-starter-test")
}
```

---

## 4. 첫 번째 API 만들기

### 4.1 Hello World Controller

```kotlin
// src/main/kotlin/com/booklog/api/HelloController.kt

package com.booklog.api

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

/**
 * @RestController: 이 클래스가 REST API 컨트롤러임을 선언
 * - Next.js의 route.ts 파일과 같은 역할
 * - 모든 메서드의 반환값이 자동으로 JSON으로 변환됨
 */
@RestController
class HelloController {

    /**
     * @GetMapping: GET 요청을 처리
     * - Next.js의 export async function GET() 과 동일
     */
    @GetMapping("/api/hello")
    fun hello(): Map<String, String> {
        return mapOf("message" to "Hello from Spring Boot!")
    }
}
```

### 4.2 프론트엔드와 비교

**Next.js (route.ts)**
```typescript
// app/api/hello/route.ts
export async function GET() {
  return Response.json({ message: "Hello from Next.js!" });
}
```

**Spring Boot (Controller)**
```kotlin
// api/HelloController.kt
@RestController
class HelloController {
    @GetMapping("/api/hello")
    fun hello() = mapOf("message" to "Hello from Spring Boot!")
}
```

### 4.3 실행 및 테스트

```bash
./gradlew bootRun

# 다른 터미널에서 테스트
curl http://localhost:8080/api/hello
# {"message":"Hello from Spring Boot!"}
```

---

## 5. 데이터베이스 연동

### 5.1 application.yml 설정

```yaml
# src/main/resources/application.yml

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/booklog?useSSL=false&serverTimezone=Asia/Seoul&characterEncoding=UTF-8
    username: booklog
    password: booklog123
    driver-class-name: com.mysql.cj.jdbc.Driver

  jpa:
    hibernate:
      ddl-auto: update  # 개발 시: 테이블 자동 생성/수정
    show-sql: true      # SQL 쿼리 로그 출력
    properties:
      hibernate:
        format_sql: true
        dialect: org.hibernate.dialect.MySQL8Dialect

server:
  port: 8080
```

### 5.2 ddl-auto 옵션 설명

| 옵션 | 설명 | 사용 시기 |
|-----|-----|---------|
| `create` | 시작 시 기존 테이블 삭제 후 재생성 | 개발 초기 |
| `create-drop` | 종료 시에도 삭제 | 테스트 |
| `update` | 변경사항만 반영 | 개발 중 |
| `validate` | 스키마 검증만 | 운영 |
| `none` | 아무것도 안함 | 운영 (Flyway 사용 시) |

---

## 6. JPA Entity 만들기

### 6.1 User Entity

```kotlin
// src/main/kotlin/com/booklog/domain/user/User.kt

package com.booklog.domain.user

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * @Entity: 이 클래스가 데이터베이스 테이블과 매핑됨을 선언
 * - TypeScript의 interface와 유사하지만, 실제 DB 테이블로 생성됨
 *
 * @Table: 테이블 이름 지정 (생략 시 클래스 이름 사용)
 */
@Entity
@Table(name = "users")  // MySQL에서 'user'는 예약어라 'users' 사용
class User(
    /**
     * @Id: 기본 키(Primary Key) 필드
     * @GeneratedValue: 자동 생성 전략
     * - UUID를 사용하면 분산 환경에서도 고유 ID 보장
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    /**
     * @Column: 컬럼 속성 지정
     * - unique: 유니크 제약조건
     * - nullable: NULL 허용 여부
     */
    @Column(unique = true, nullable = false)
    val email: String,

    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    // JPA는 기본 생성자가 필요함 (Kotlin에서는 자동 처리)
}
```

### 6.2 프론트엔드 타입과 비교

**Frontend (TypeScript)**
```typescript
// types/index.ts
interface User {
  id: string;
  email: string;
  createdAt: string;
}
```

**Backend (Kotlin Entity)**
```kotlin
// domain/user/User.kt
@Entity
@Table(name = "users")
class User(
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @Column(unique = true, nullable = false)
    val email: String,

    val createdAt: LocalDateTime = LocalDateTime.now()
)
```

### 6.3 Group Entity

```kotlin
// src/main/kotlin/com/booklog/domain/group/Group.kt

package com.booklog.domain.group

import com.booklog.domain.user.User
import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "groups")
class Group(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @Column(nullable = false)
    val name: String,

    /**
     * inviteCode: 6자리 초대 코드
     * - 그룹 참여 시 사용
     */
    @Column(unique = true, nullable = false, length = 6)
    val inviteCode: String,

    /**
     * @ManyToOne: 다대일 관계
     * - 여러 그룹이 한 사용자에 의해 생성될 수 있음
     * - User와의 외래 키 관계
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    val createdBy: User,

    val createdAt: LocalDateTime = LocalDateTime.now()
)
```

---

## 7. Repository 패턴 이해하기

### 7.1 Repository란?

Repository는 데이터베이스 접근을 추상화하는 계층입니다.

- 프론트엔드의 API 클라이언트(`lib/api/client.ts`)와 유사
- SQL 쿼리를 직접 작성하지 않고 메서드로 데이터 접근
- Spring Data JPA가 구현체를 자동 생성

### 7.2 UserRepository

```kotlin
// src/main/kotlin/com/booklog/domain/user/UserRepository.kt

package com.booklog.domain.user

import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

/**
 * JpaRepository를 상속받으면 기본 CRUD 메서드가 자동 제공됨:
 * - save(entity): INSERT or UPDATE
 * - findById(id): SELECT by ID
 * - findAll(): SELECT all
 * - delete(entity): DELETE
 * - count(): COUNT
 */
interface UserRepository : JpaRepository<User, UUID> {

    /**
     * 메서드 이름 규칙으로 쿼리 자동 생성:
     * findByEmail -> SELECT * FROM users WHERE email = ?
     *
     * Optional<User>: 결과가 없을 수 있음을 표현 (null-safety)
     */
    fun findByEmail(email: String): User?

    /**
     * existsByEmail -> SELECT EXISTS(SELECT 1 FROM users WHERE email = ?)
     */
    fun existsByEmail(email: String): Boolean
}
```

### 7.3 프론트엔드와 비교

**Frontend (API 호출)**
```typescript
// lib/api/auth.ts
export const authApi = {
  getUser: (email: string) =>
    apiClient.get<User>(`/users?email=${email}`),
};
```

**Backend (Repository)**
```kotlin
// domain/user/UserRepository.kt
interface UserRepository : JpaRepository<User, UUID> {
    fun findByEmail(email: String): User?
}
```

### 7.4 메서드 이름 쿼리 규칙

| 메서드 이름 | 생성되는 쿼리 |
|-----------|-------------|
| `findByEmail` | `WHERE email = ?` |
| `findByNameContaining` | `WHERE name LIKE %?%` |
| `findByCreatedAtAfter` | `WHERE created_at > ?` |
| `findByStatusAndGroupId` | `WHERE status = ? AND group_id = ?` |
| `countByGroupId` | `SELECT COUNT(*) WHERE group_id = ?` |
| `deleteByUserId` | `DELETE WHERE user_id = ?` |

---

## 8. Service 계층 만들기

### 8.1 Service란?

Service는 비즈니스 로직을 담당하는 계층입니다.

- Controller: HTTP 요청/응답 처리 (얇게 유지)
- Service: 비즈니스 로직 (핵심 로직)
- Repository: 데이터 접근

### 8.2 UserService

```kotlin
// src/main/kotlin/com/booklog/domain/user/UserService.kt

package com.booklog.domain.user

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

/**
 * @Service: 이 클래스가 비즈니스 로직 담당임을 선언
 * - Spring이 자동으로 인스턴스 생성 및 관리 (의존성 주입)
 */
@Service
class UserService(
    /**
     * 생성자 주입 (Constructor Injection)
     * - Spring이 자동으로 UserRepository 인스턴스 주입
     * - 프론트엔드의 import와 유사하지만, 런타임에 주입됨
     */
    private val userRepository: UserRepository
) {

    /**
     * @Transactional(readOnly = true)
     * - 읽기 전용 트랜잭션
     * - 성능 최적화 및 데이터 변경 방지
     */
    @Transactional(readOnly = true)
    fun findById(id: UUID): User? {
        return userRepository.findById(id).orElse(null)
    }

    @Transactional(readOnly = true)
    fun findByEmail(email: String): User? {
        return userRepository.findByEmail(email)
    }

    /**
     * @Transactional
     * - 데이터 변경 시 사용
     * - 실패 시 자동 롤백
     */
    @Transactional
    fun createUser(email: String): User {
        // 중복 검사
        if (userRepository.existsByEmail(email)) {
            throw IllegalArgumentException("이미 가입된 이메일입니다.")
        }

        val user = User(email = email)
        return userRepository.save(user)
    }
}
```

### 8.3 계층 구조 도식

```
┌─────────────────────────────────────────────────────────┐
│  Client (Frontend)                                       │
│  fetch('/api/users', { method: 'POST', body: ... })     │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Controller Layer                                        │
│  @PostMapping("/api/users")                             │
│  fun createUser(@RequestBody request): Response          │
│  - HTTP 요청 파싱                                        │
│  - 입력 검증                                             │
│  - 응답 포맷팅                                           │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Service Layer                                           │
│  @Service class UserService                              │
│  fun createUser(email: String): User                     │
│  - 비즈니스 로직                                         │
│  - 트랜잭션 관리                                         │
│  - 여러 Repository 조합                                  │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Repository Layer                                        │
│  interface UserRepository : JpaRepository                │
│  fun save(user): User                                   │
│  - 데이터베이스 접근                                     │
│  - SQL 쿼리 실행                                         │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│  Database (MySQL)                                        │
│  INSERT INTO users (id, email, created_at) VALUES (...)  │
└─────────────────────────────────────────────────────────┘
```

---

## 9. 인증 시스템 구축

### 9.1 JWT 개요

JWT (JSON Web Token)는 상태 없는(stateless) 인증 방식입니다.

```
┌──────────────────────────────────────────────────────────┐
│                    JWT 인증 흐름                          │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  1. 로그인 요청                                           │
│     Client → POST /api/auth/verify-otp {email, code}     │
│                                                          │
│  2. 토큰 발급                                             │
│     Server → {token: "eyJhbGciOiJIUzI1NiIs..."}          │
│                                                          │
│  3. 토큰 저장                                             │
│     Client: localStorage.setItem("token", token)         │
│                                                          │
│  4. 인증된 요청                                           │
│     Client → GET /api/groups                             │
│              Header: Authorization: Bearer eyJ...        │
│                                                          │
│  5. 토큰 검증                                             │
│     Server: JWT 서명 검증 → 사용자 정보 추출              │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### 9.2 JWT 의존성 추가

```kotlin
// build.gradle.kts
dependencies {
    // JWT 라이브러리
    implementation("io.jsonwebtoken:jjwt-api:0.12.5")
    runtimeOnly("io.jsonwebtoken:jjwt-impl:0.12.5")
    runtimeOnly("io.jsonwebtoken:jjwt-jackson:0.12.5")
}
```

### 9.3 JWT 설정

```yaml
# application.yml
jwt:
  secret: your-very-long-secret-key-at-least-256-bits-for-hs256
  expiration: 86400000  # 24시간 (밀리초)
```

### 9.4 JwtProvider 구현

```kotlin
// src/main/kotlin/com/booklog/config/jwt/JwtProvider.kt

package com.booklog.config.jwt

import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import java.util.Date
import javax.crypto.SecretKey

/**
 * JWT 토큰 생성 및 검증을 담당하는 컴포넌트
 */
@Component
class JwtProvider(
    @Value("\${jwt.secret}") private val secret: String,
    @Value("\${jwt.expiration}") private val expiration: Long
) {

    private val key: SecretKey by lazy {
        Keys.hmacShaKeyFor(secret.toByteArray())
    }

    /**
     * JWT 토큰 생성
     */
    fun createToken(userId: String, email: String): String {
        val now = Date()
        val expiryDate = Date(now.time + expiration)

        return Jwts.builder()
            .subject(userId)                    // 토큰 주체 (사용자 ID)
            .claim("email", email)              // 추가 정보
            .issuedAt(now)                      // 발급 시간
            .expiration(expiryDate)             // 만료 시간
            .signWith(key)                      // 서명
            .compact()                          // 토큰 문자열 생성
    }

    /**
     * 토큰에서 사용자 ID 추출
     */
    fun getUserIdFromToken(token: String): String {
        return Jwts.parser()
            .verifyWith(key)
            .build()
            .parseSignedClaims(token)
            .payload
            .subject
    }

    /**
     * 토큰 유효성 검증
     */
    fun validateToken(token: String): Boolean {
        return try {
            Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
            true
        } catch (e: Exception) {
            false
        }
    }
}
```

---

## 10. 에러 핸들링

### 10.1 커스텀 예외 정의

```kotlin
// src/main/kotlin/com/booklog/common/exception/Exceptions.kt

package com.booklog.common.exception

/**
 * 비즈니스 로직 예외의 기본 클래스
 */
open class BusinessException(
    val code: String,
    override val message: String
) : RuntimeException(message)

/**
 * 리소스를 찾을 수 없을 때 (404)
 */
class NotFoundException(
    resource: String,
    id: String
) : BusinessException(
    code = "NOT_FOUND",
    message = "$resource 을(를) 찾을 수 없습니다: $id"
)

/**
 * 인증 실패 (401)
 */
class UnauthorizedException(
    message: String = "인증이 필요합니다."
) : BusinessException(
    code = "UNAUTHORIZED",
    message = message
)

/**
 * 권한 없음 (403)
 */
class ForbiddenException(
    message: String = "권한이 없습니다."
) : BusinessException(
    code = "FORBIDDEN",
    message = message
)

/**
 * 잘못된 요청 (400)
 */
class BadRequestException(
    message: String
) : BusinessException(
    code = "BAD_REQUEST",
    message = message
)
```

### 10.2 전역 예외 핸들러

```kotlin
// src/main/kotlin/com/booklog/common/exception/GlobalExceptionHandler.kt

package com.booklog.common.exception

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice

/**
 * 응답 포맷
 */
data class ErrorResponse(
    val message: String,
    val code: String? = null
)

/**
 * @RestControllerAdvice: 모든 컨트롤러의 예외를 처리
 * - Next.js의 error.tsx와 유사한 역할
 */
@RestControllerAdvice
class GlobalExceptionHandler {

    @ExceptionHandler(NotFoundException::class)
    fun handleNotFound(e: NotFoundException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(ErrorResponse(e.message, e.code))
    }

    @ExceptionHandler(UnauthorizedException::class)
    fun handleUnauthorized(e: UnauthorizedException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(ErrorResponse(e.message, e.code))
    }

    @ExceptionHandler(ForbiddenException::class)
    fun handleForbidden(e: ForbiddenException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.FORBIDDEN)
            .body(ErrorResponse(e.message, e.code))
    }

    @ExceptionHandler(BadRequestException::class)
    fun handleBadRequest(e: BadRequestException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(e.message, e.code))
    }

    /**
     * 예상치 못한 모든 예외 처리
     */
    @ExceptionHandler(Exception::class)
    fun handleGeneral(e: Exception): ResponseEntity<ErrorResponse> {
        // 실제 환경에서는 로깅 추가
        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ErrorResponse("서버 오류가 발생했습니다.", "INTERNAL_ERROR"))
    }
}
```

---

## 11. 테스트 작성하기

### 11.1 테스트 종류

| 종류 | 설명 | 속도 |
|-----|-----|-----|
| Unit Test | 개별 클래스/메서드 테스트 | 빠름 |
| Integration Test | 여러 계층 통합 테스트 | 보통 |
| E2E Test | 전체 API 테스트 | 느림 |

### 11.2 Service 단위 테스트

```kotlin
// src/test/kotlin/com/booklog/domain/user/UserServiceTest.kt

package com.booklog.domain.user

import io.mockk.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import java.util.*

class UserServiceTest {

    // Mock 객체 생성 - 실제 DB 없이 테스트
    private lateinit var userRepository: UserRepository
    private lateinit var userService: UserService

    @BeforeEach
    fun setup() {
        userRepository = mockk()
        userService = UserService(userRepository)
    }

    @Test
    fun `새 사용자 생성 성공`() {
        // Given: 테스트 준비
        val email = "test@example.com"
        every { userRepository.existsByEmail(email) } returns false
        every { userRepository.save(any()) } answers {
            firstArg<User>().copy(id = UUID.randomUUID())
        }

        // When: 테스트 실행
        val user = userService.createUser(email)

        // Then: 검증
        assertEquals(email, user.email)
        verify { userRepository.save(any()) }
    }

    @Test
    fun `이미 가입된 이메일로 생성 시 예외`() {
        // Given
        val email = "existing@example.com"
        every { userRepository.existsByEmail(email) } returns true

        // When & Then
        val exception = assertThrows(IllegalArgumentException::class.java) {
            userService.createUser(email)
        }
        assertEquals("이미 가입된 이메일입니다.", exception.message)
    }
}
```

### 11.3 Controller 통합 테스트

```kotlin
// src/test/kotlin/com/booklog/api/auth/AuthControllerTest.kt

package com.booklog.api.auth

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.post

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

    @Autowired
    private lateinit var mockMvc: MockMvc

    @Test
    fun `OTP 요청 성공`() {
        mockMvc.post("/api/auth/request-otp") {
            contentType = MediaType.APPLICATION_JSON
            content = """{"email": "test@example.com"}"""
        }.andExpect {
            status { isOk() }
            jsonPath("$.message") { exists() }
        }
    }
}
```

---

## 다음 단계

이 가이드를 따라 기본 구조를 이해했다면, 다음 순서로 진행하세요:

1. **Step 01**: 프로젝트 초기 설정 및 Hello World
2. **Step 02**: User Entity + Repository 구현
3. **Step 03**: OTP 인증 시스템 구현
4. **Step 04**: Group CRUD 구현
5. **Step 05**: Book 검색 API 연동
6. **Step 06**: ReadingLog CRUD 구현
7. **Step 07**: Vote 시스템 구현
8. **Step 08**: Post 게시판 구현
9. **Step 09**: 프론트엔드 연동 및 테스트

각 단계는 `skills/` 폴더의 스킬 파일로 자세히 안내됩니다.
