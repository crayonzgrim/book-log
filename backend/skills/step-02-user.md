# Step 02: User Entity 및 Repository 구현

> 이 스텝에서는 첫 번째 도메인 엔티티인 User를 구현합니다.

## 학습 목표

- [ ] JPA Entity 개념 이해
- [ ] Repository 패턴 학습
- [ ] DTO(Data Transfer Object) 패턴 학습
- [ ] 테스트 코드 작성

---

## 1. Entity 개념 이해

### 1.1 Entity란?

Entity는 데이터베이스 테이블과 1:1로 매핑되는 클래스입니다.

**프론트엔드와 비교:**
```
TypeScript Interface          Kotlin Entity
─────────────────────────────────────────────
타입 정의만 함              →  실제 DB 테이블 생성
런타임에 존재하지 않음      →  런타임에 객체로 존재
API 응답 형태 정의          →  영구 저장되는 데이터 구조
```

### 1.2 JPA 어노테이션 설명

```kotlin
@Entity         // 이 클래스가 DB 테이블임을 선언
@Table          // 테이블 이름, 제약조건 등 지정
@Id             // Primary Key 필드
@GeneratedValue // PK 자동 생성 전략
@Column         // 컬럼 속성 (nullable, unique 등)
```

---

## 2. User Entity 구현

### 2.1 패키지 구조 생성

```
src/main/kotlin/com/booklog/
├── domain/
│   └── user/
│       ├── User.kt
│       ├── UserRepository.kt
│       └── UserService.kt
```

### 2.2 User Entity

```kotlin
// src/main/kotlin/com/booklog/domain/user/User.kt

package com.booklog.domain.user

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * 사용자 엔티티
 *
 * 이 클래스는 'users' 테이블과 매핑됩니다.
 * JPA가 자동으로 다음 테이블을 생성합니다:
 *
 * CREATE TABLE users (
 *   id UUID PRIMARY KEY,
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   created_at TIMESTAMP NOT NULL
 * );
 */
@Entity
@Table(
    name = "users",  // PostgreSQL에서 'user'는 예약어
    indexes = [
        Index(name = "idx_users_email", columnList = "email")
    ]
)
class User(
    /**
     * Primary Key
     *
     * UUID 사용 이유:
     * 1. 분산 시스템에서 충돌 없이 고유 ID 생성
     * 2. 보안: 순차적 ID보다 추측하기 어려움
     * 3. DB 간 마이그레이션 용이
     *
     * GenerationType.UUID: JPA가 UUID 자동 생성
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    /**
     * 이메일 (로그인 ID로 사용)
     *
     * unique = true: 중복 불가
     * nullable = false: NULL 불가
     */
    @Column(unique = true, nullable = false)
    val email: String,

    /**
     * 생성 시간
     *
     * 기본값: 현재 시간
     * LocalDateTime: Java 8+ 날짜/시간 API
     */
    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    /**
     * JPA는 기본 생성자가 필요합니다.
     * Kotlin의 data class에서는 plugin.jpa가 자동으로 생성해줍니다.
     *
     * 또한, equals/hashCode를 id 기반으로 오버라이드하면
     * JPA 영속성 컨텍스트에서 동일성 비교가 정확해집니다.
     */
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is User) return false
        return id == other.id
    }

    override fun hashCode(): Int = id?.hashCode() ?: 0
}
```

### 2.3 왜 data class를 쓰지 않나요?

```kotlin
// data class 사용 시 문제점:
data class User(...)  // copy(), equals() 등 자동 생성

// 1. copy()로 새 객체 생성 시 영속성 문제
val user2 = user1.copy(email = "new@email.com")
// user2는 새 객체지만 같은 id를 가짐 → 혼란

// 2. equals()가 모든 필드 비교
// Entity는 id로만 동일성 판단해야 함

// 따라서 일반 class 사용을 권장
class User(...)
```

---

## 3. UserRepository 구현

### 3.1 Repository란?

Repository는 데이터베이스 접근을 추상화하는 인터페이스입니다.

**프론트엔드와 비교:**
```typescript
// Frontend: API Client
const userApi = {
  getByEmail: (email: string) =>
    fetch(`/api/users?email=${email}`)
}

// Backend: Repository
interface UserRepository {
  fun findByEmail(email: String): User?
}
```

### 3.2 UserRepository 인터페이스

```kotlin
// src/main/kotlin/com/booklog/domain/user/UserRepository.kt

package com.booklog.domain.user

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

/**
 * User 엔티티의 데이터 접근 인터페이스
 *
 * JpaRepository<Entity타입, PK타입>을 상속받으면
 * 기본 CRUD 메서드가 자동으로 제공됩니다:
 *
 * - save(entity): INSERT 또는 UPDATE
 * - findById(id): SELECT by ID
 * - findAll(): SELECT all
 * - delete(entity): DELETE
 * - count(): COUNT
 *
 * 실제 구현체는 Spring Data JPA가 런타임에 자동 생성합니다.
 */
interface UserRepository : JpaRepository<User, UUID> {

    /**
     * 이메일로 사용자 조회
     *
     * 메서드 이름만으로 쿼리가 자동 생성됩니다:
     * SELECT * FROM users WHERE email = ?
     *
     * 반환 타입이 User?인 이유:
     * - 결과가 없을 수 있음 (Kotlin null safety)
     * - Java의 Optional<User>와 동일한 의미
     */
    fun findByEmail(email: String): User?

    /**
     * 이메일 존재 여부 확인
     *
     * existsBy... 패턴:
     * SELECT EXISTS(SELECT 1 FROM users WHERE email = ?)
     *
     * count()보다 효율적 (첫 번째 결과만 확인)
     */
    fun existsByEmail(email: String): Boolean

    /**
     * 커스텀 쿼리 예시 (JPQL)
     *
     * @Query: 직접 쿼리 작성 시 사용
     * JPQL: SQL과 유사하지만 Entity 이름과 필드명 사용
     */
    @Query("SELECT u FROM User u WHERE u.email LIKE %:domain")
    fun findByEmailDomain(domain: String): List<User>
}
```

### 3.3 메서드 이름 규칙

Spring Data JPA는 메서드 이름을 파싱하여 쿼리를 생성합니다:

| 메서드 이름 | 생성되는 SQL |
|-----------|-------------|
| `findByEmail(email)` | `WHERE email = ?` |
| `findByEmailContaining(str)` | `WHERE email LIKE %?%` |
| `findByCreatedAtAfter(date)` | `WHERE created_at > ?` |
| `findByEmailAndCreatedAt(...)` | `WHERE email = ? AND created_at = ?` |
| `findTop10ByOrderByCreatedAtDesc()` | `ORDER BY created_at DESC LIMIT 10` |
| `countByEmail(email)` | `SELECT COUNT(*) WHERE email = ?` |
| `deleteByEmail(email)` | `DELETE WHERE email = ?` |

---

## 4. UserService 구현

### 4.1 Service 계층의 역할

```
Controller (얇게)        Service (두껍게)         Repository (단순)
─────────────────────────────────────────────────────────────────
HTTP 처리               비즈니스 로직            데이터 접근
요청 파싱               트랜잭션 관리            SQL 실행
응답 포맷팅             검증 로직
                        여러 Repository 조합
```

### 4.2 UserService 클래스

```kotlin
// src/main/kotlin/com/booklog/domain/user/UserService.kt

package com.booklog.domain.user

import com.booklog.common.exception.BadRequestException
import com.booklog.common.exception.NotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

/**
 * User 관련 비즈니스 로직을 담당하는 서비스
 *
 * @Service: Spring이 이 클래스를 Bean으로 관리
 * - 싱글톤으로 생성되어 애플리케이션 전역에서 사용
 * - 다른 클래스에서 생성자 주입으로 사용 가능
 */
@Service
class UserService(
    /**
     * 생성자 주입 (Constructor Injection)
     *
     * Spring이 자동으로 UserRepository 인스턴스를 주입합니다.
     * private val로 선언하면 필드로 저장됩니다.
     *
     * 프론트엔드와 비교:
     * - import { apiClient } from '@/lib/api' 와 유사
     * - 하지만 런타임에 Spring이 주입해줌
     */
    private val userRepository: UserRepository
) {

    /**
     * ID로 사용자 조회
     *
     * @Transactional(readOnly = true)
     * - 읽기 전용 트랜잭션
     * - 성능 최적화 (Hibernate flush 모드 변경)
     * - 데이터 변경 방지
     */
    @Transactional(readOnly = true)
    fun findById(id: UUID): User {
        return userRepository.findById(id)
            .orElseThrow { NotFoundException("User", id.toString()) }
    }

    /**
     * 이메일로 사용자 조회
     */
    @Transactional(readOnly = true)
    fun findByEmail(email: String): User? {
        return userRepository.findByEmail(email)
    }

    /**
     * 사용자 존재 여부 확인
     */
    @Transactional(readOnly = true)
    fun existsByEmail(email: String): Boolean {
        return userRepository.existsByEmail(email)
    }

    /**
     * 새 사용자 생성
     *
     * @Transactional
     * - 데이터 변경이 있으므로 읽기 전용 아님
     * - 메서드 실행 중 예외 발생 시 자동 롤백
     */
    @Transactional
    fun createUser(email: String): User {
        // 이메일 형식 검증
        if (!isValidEmail(email)) {
            throw BadRequestException("유효하지 않은 이메일 형식입니다.")
        }

        // 중복 검사
        if (userRepository.existsByEmail(email)) {
            throw BadRequestException("이미 가입된 이메일입니다.")
        }

        // 저장 및 반환
        val user = User(email = email)
        return userRepository.save(user)
    }

    /**
     * 사용자 조회 또는 생성 (로그인 시 사용)
     *
     * 이메일로 기존 사용자를 찾고, 없으면 새로 생성
     */
    @Transactional
    fun findOrCreateByEmail(email: String): User {
        return userRepository.findByEmail(email)
            ?: createUser(email)
    }

    /**
     * 이메일 형식 검증
     */
    private fun isValidEmail(email: String): Boolean {
        val emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\$".toRegex()
        return email.matches(emailRegex)
    }
}
```

---

## 5. 예외 클래스 생성

### 5.1 공통 예외 클래스

```kotlin
// src/main/kotlin/com/booklog/common/exception/Exceptions.kt

package com.booklog.common.exception

/**
 * 비즈니스 로직 예외의 기본 클래스
 *
 * RuntimeException을 상속받아 Unchecked Exception으로 만듦
 * - 메서드 시그니처에 throws 선언 불필요
 * - Spring이 자동으로 적절한 HTTP 응답으로 변환
 */
open class BusinessException(
    val code: String,
    override val message: String
) : RuntimeException(message)

/**
 * 404 Not Found
 */
class NotFoundException(
    resource: String,
    id: String
) : BusinessException(
    code = "NOT_FOUND",
    message = "$resource 을(를) 찾을 수 없습니다: $id"
)

/**
 * 400 Bad Request
 */
class BadRequestException(
    message: String
) : BusinessException(
    code = "BAD_REQUEST",
    message = message
)

/**
 * 401 Unauthorized
 */
class UnauthorizedException(
    message: String = "인증이 필요합니다."
) : BusinessException(
    code = "UNAUTHORIZED",
    message = message
)

/**
 * 403 Forbidden
 */
class ForbiddenException(
    message: String = "권한이 없습니다."
) : BusinessException(
    code = "FORBIDDEN",
    message = message
)
```

### 5.2 전역 예외 핸들러

```kotlin
// src/main/kotlin/com/booklog/common/exception/GlobalExceptionHandler.kt

package com.booklog.common.exception

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice

/**
 * API 에러 응답 포맷
 */
data class ErrorResponse(
    val message: String,
    val code: String? = null
)

/**
 * 전역 예외 처리기
 *
 * @RestControllerAdvice: 모든 컨트롤러의 예외를 여기서 처리
 *
 * 프론트엔드와 비교:
 * - Next.js의 error.tsx와 유사
 * - 하지만 API 응답을 JSON으로 반환
 */
@RestControllerAdvice
class GlobalExceptionHandler {

    @ExceptionHandler(NotFoundException::class)
    fun handleNotFound(e: NotFoundException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)  // 404
            .body(ErrorResponse(e.message, e.code))
    }

    @ExceptionHandler(BadRequestException::class)
    fun handleBadRequest(e: BadRequestException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)  // 400
            .body(ErrorResponse(e.message, e.code))
    }

    @ExceptionHandler(UnauthorizedException::class)
    fun handleUnauthorized(e: UnauthorizedException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)  // 401
            .body(ErrorResponse(e.message, e.code))
    }

    @ExceptionHandler(ForbiddenException::class)
    fun handleForbidden(e: ForbiddenException): ResponseEntity<ErrorResponse> {
        return ResponseEntity
            .status(HttpStatus.FORBIDDEN)  // 403
            .body(ErrorResponse(e.message, e.code))
    }

    /**
     * 입력 검증 실패 처리 (@Valid 실패 시)
     */
    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun handleValidation(e: MethodArgumentNotValidException): ResponseEntity<ErrorResponse> {
        val message = e.bindingResult.fieldErrors
            .joinToString(", ") { "${it.field}: ${it.defaultMessage}" }
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(message, "VALIDATION_ERROR"))
    }

    /**
     * 기타 모든 예외 처리
     */
    @ExceptionHandler(Exception::class)
    fun handleGeneral(e: Exception): ResponseEntity<ErrorResponse> {
        // 프로덕션에서는 상세 에러 메시지를 숨기고 로깅만
        e.printStackTrace()  // 개발 중에는 출력
        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)  // 500
            .body(ErrorResponse("서버 오류가 발생했습니다.", "INTERNAL_ERROR"))
    }
}
```

---

## 6. 테스트 코드 작성

### 6.1 테스트 의존성 추가

```kotlin
// build.gradle.kts
dependencies {
    // ... 기존 의존성

    // 테스트
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("io.mockk:mockk:1.13.10")  // Kotlin용 Mock 라이브러리
}
```

### 6.2 UserService 단위 테스트

```kotlin
// src/test/kotlin/com/booklog/domain/user/UserServiceTest.kt

package com.booklog.domain.user

import com.booklog.common.exception.BadRequestException
import io.mockk.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import java.util.*

/**
 * UserService 단위 테스트
 *
 * Mock을 사용하여 Repository 의존성 없이 Service 로직만 테스트
 */
class UserServiceTest {

    // Mock 객체: 실제 DB 없이 가짜 응답 반환
    private lateinit var userRepository: UserRepository

    // 테스트 대상
    private lateinit var userService: UserService

    /**
     * 각 테스트 전에 실행
     */
    @BeforeEach
    fun setup() {
        userRepository = mockk()  // Mock 객체 생성
        userService = UserService(userRepository)  // Mock 주입
    }

    @Test
    @DisplayName("새 사용자 생성 - 성공")
    fun createUser_success() {
        // Given: 테스트 조건 설정
        val email = "test@example.com"
        val savedUser = User(id = UUID.randomUUID(), email = email)

        every { userRepository.existsByEmail(email) } returns false
        every { userRepository.save(any()) } returns savedUser

        // When: 테스트 실행
        val result = userService.createUser(email)

        // Then: 결과 검증
        assertEquals(email, result.email)
        assertNotNull(result.id)

        // Mock 호출 검증
        verify(exactly = 1) { userRepository.existsByEmail(email) }
        verify(exactly = 1) { userRepository.save(any()) }
    }

    @Test
    @DisplayName("새 사용자 생성 - 중복 이메일 실패")
    fun createUser_duplicateEmail_throwsException() {
        // Given
        val email = "existing@example.com"
        every { userRepository.existsByEmail(email) } returns true

        // When & Then
        val exception = assertThrows<BadRequestException> {
            userService.createUser(email)
        }

        assertEquals("이미 가입된 이메일입니다.", exception.message)
        verify { userRepository.existsByEmail(email) }
        verify(exactly = 0) { userRepository.save(any()) }  // save 호출 안됨
    }

    @Test
    @DisplayName("새 사용자 생성 - 잘못된 이메일 형식")
    fun createUser_invalidEmail_throwsException() {
        // Given
        val invalidEmail = "not-an-email"

        // When & Then
        val exception = assertThrows<BadRequestException> {
            userService.createUser(invalidEmail)
        }

        assertEquals("유효하지 않은 이메일 형식입니다.", exception.message)
    }

    @Test
    @DisplayName("findOrCreateByEmail - 기존 사용자 반환")
    fun findOrCreateByEmail_existingUser_returnsUser() {
        // Given
        val email = "existing@example.com"
        val existingUser = User(id = UUID.randomUUID(), email = email)
        every { userRepository.findByEmail(email) } returns existingUser

        // When
        val result = userService.findOrCreateByEmail(email)

        // Then
        assertEquals(existingUser.id, result.id)
        verify(exactly = 0) { userRepository.save(any()) }
    }
}
```

### 6.3 테스트 실행

```bash
./gradlew test

# 특정 테스트만 실행
./gradlew test --tests "com.booklog.domain.user.UserServiceTest"
```

---

## 확인 사항

- [ ] User Entity 생성 완료
- [ ] UserRepository 인터페이스 정의
- [ ] UserService 비즈니스 로직 구현
- [ ] 예외 클래스 및 핸들러 구현
- [ ] 테스트 코드 작성 및 통과
- [ ] `./gradlew bootRun` 실행 시 users 테이블 자동 생성 확인

## 다음 스텝

[Step 03: OTP 인증 시스템 구현](./step-03-auth.md)
