# Step 03: OTP 인증 시스템 구현

> 이 스텝에서는 이메일 OTP 기반 인증 시스템과 JWT 토큰 발급을 구현합니다.

## 학습 목표

- [ ] OTP (One-Time Password) 개념 이해
- [ ] JWT (JSON Web Token) 이해 및 구현
- [ ] Spring Security 기본 설정
- [ ] 인증 Controller 구현

---

## 1. 인증 흐름 이해

### 1.1 OTP 인증 흐름

```
┌──────────────────────────────────────────────────────────────┐
│                    OTP 인증 흐름                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  1. OTP 요청                                                  │
│     POST /api/auth/request-otp                               │
│     Body: { "email": "user@example.com" }                    │
│                                                              │
│  2. 서버: OTP 생성 및 저장                                    │
│     - 6자리 숫자 생성 (예: 123456)                            │
│     - Redis/DB에 저장 (유효시간 5분)                          │
│     - 이메일 발송 (MVP에서는 콘솔 출력)                        │
│                                                              │
│  3. OTP 검증 요청                                             │
│     POST /api/auth/verify-otp                                │
│     Body: { "email": "user@example.com", "code": "123456" }  │
│                                                              │
│  4. 서버: OTP 검증 및 JWT 발급                                │
│     - OTP 일치 확인                                           │
│     - 사용자 조회/생성                                        │
│     - JWT 토큰 생성                                           │
│                                                              │
│  5. 응답                                                      │
│     { "user": {...}, "token": "eyJ..." }                     │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### 1.2 JWT 인증 흐름

```
┌──────────────────────────────────────────────────────────────┐
│                    JWT 인증 흐름                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  1. 클라이언트: 토큰 저장                                     │
│     localStorage.setItem("token", "eyJ...")                  │
│                                                              │
│  2. API 요청 시 토큰 포함                                     │
│     GET /api/groups                                          │
│     Header: Authorization: Bearer eyJ...                     │
│                                                              │
│  3. 서버: 토큰 검증                                           │
│     - 서명 검증                                               │
│     - 만료 시간 확인                                          │
│     - 사용자 정보 추출                                        │
│                                                              │
│  4. 요청 처리                                                 │
│     - 인증된 사용자로 비즈니스 로직 실행                       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 2. JWT 의존성 추가

### 2.1 build.gradle.kts

```kotlin
dependencies {
    // ... 기존 의존성

    // JWT
    implementation("io.jsonwebtoken:jjwt-api:0.12.5")
    runtimeOnly("io.jsonwebtoken:jjwt-impl:0.12.5")
    runtimeOnly("io.jsonwebtoken:jjwt-jackson:0.12.5")
}
```

### 2.2 application.yml

```yaml
jwt:
  # 256비트(32바이트) 이상의 시크릿 키
  # 프로덕션에서는 반드시 환경 변수로 관리
  secret: ${JWT_SECRET:your-256-bit-secret-key-here-must-be-at-least-32-characters-long}
  expiration: 86400000  # 24시간 (밀리초)

otp:
  expiration: 300  # 5분 (초)
  length: 6
```

---

## 3. OTP 저장소 구현

### 3.1 OTP Entity

MVP에서는 간단히 DB에 저장합니다. (프로덕션에서는 Redis 권장)

```kotlin
// src/main/kotlin/com/booklog/domain/auth/OtpCode.kt

package com.booklog.domain.auth

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * OTP 코드 저장 엔티티
 *
 * MVP에서는 DB 저장, 프로덕션에서는 Redis 권장
 * Redis 장점: TTL 자동 만료, 빠른 조회, 분산 환경 지원
 */
@Entity
@Table(name = "otp_codes")
class OtpCode(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @Column(nullable = false)
    val email: String,

    @Column(nullable = false, length = 6)
    val code: String,

    @Column(nullable = false)
    val expiresAt: LocalDateTime,

    @Column(nullable = false)
    var verified: Boolean = false,

    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    /**
     * OTP가 유효한지 확인
     */
    fun isValid(): Boolean {
        return !verified && LocalDateTime.now().isBefore(expiresAt)
    }
}
```

### 3.2 OtpRepository

```kotlin
// src/main/kotlin/com/booklog/domain/auth/OtpRepository.kt

package com.booklog.domain.auth

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import java.time.LocalDateTime
import java.util.UUID

interface OtpRepository : JpaRepository<OtpCode, UUID> {

    /**
     * 이메일로 최신 유효한 OTP 조회
     */
    fun findFirstByEmailAndVerifiedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
        email: String,
        now: LocalDateTime
    ): OtpCode?

    /**
     * 만료된 OTP 삭제 (정리용)
     */
    @Modifying
    @Query("DELETE FROM OtpCode o WHERE o.expiresAt < :now")
    fun deleteExpired(now: LocalDateTime): Int
}
```

---

## 4. JWT Provider 구현

```kotlin
// src/main/kotlin/com/booklog/config/jwt/JwtProvider.kt

package com.booklog.config.jwt

import io.jsonwebtoken.Claims
import io.jsonwebtoken.ExpiredJwtException
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.MalformedJwtException
import io.jsonwebtoken.security.Keys
import io.jsonwebtoken.security.SignatureException
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import java.util.Date
import javax.crypto.SecretKey

/**
 * JWT 토큰 생성 및 검증 담당
 *
 * JWT 구조:
 * header.payload.signature
 *
 * Header: 알고리즘, 토큰 타입
 * Payload: 사용자 정보 (claims)
 * Signature: 서명 (위변조 방지)
 */
@Component
class JwtProvider(
    @Value("\${jwt.secret}") private val secret: String,
    @Value("\${jwt.expiration}") private val expiration: Long
) {
    /**
     * 시크릿 키 생성 (lazy: 처음 사용될 때 생성)
     */
    private val key: SecretKey by lazy {
        Keys.hmacShaKeyFor(secret.toByteArray())
    }

    /**
     * JWT 토큰 생성
     *
     * @param userId 사용자 ID (토큰의 subject)
     * @param email 이메일 (추가 정보)
     * @return JWT 토큰 문자열
     */
    fun createToken(userId: String, email: String): String {
        val now = Date()
        val expiryDate = Date(now.time + expiration)

        return Jwts.builder()
            .subject(userId)              // 토큰 주체 (사용자 식별자)
            .claim("email", email)        // 커스텀 클레임
            .issuedAt(now)                // 발급 시간
            .expiration(expiryDate)       // 만료 시간
            .signWith(key)                // 서명
            .compact()                    // 토큰 문자열 생성
    }

    /**
     * 토큰에서 Claims 추출
     */
    fun getClaims(token: String): Claims {
        return Jwts.parser()
            .verifyWith(key)
            .build()
            .parseSignedClaims(token)
            .payload
    }

    /**
     * 토큰에서 사용자 ID 추출
     */
    fun getUserIdFromToken(token: String): String {
        return getClaims(token).subject
    }

    /**
     * 토큰에서 이메일 추출
     */
    fun getEmailFromToken(token: String): String {
        return getClaims(token)["email"] as String
    }

    /**
     * 토큰 유효성 검증
     */
    fun validateToken(token: String): Boolean {
        return try {
            getClaims(token)
            true
        } catch (e: ExpiredJwtException) {
            false  // 만료됨
        } catch (e: MalformedJwtException) {
            false  // 잘못된 형식
        } catch (e: SignatureException) {
            false  // 서명 불일치
        } catch (e: Exception) {
            false
        }
    }
}
```

---

## 5. Auth Service 구현

```kotlin
// src/main/kotlin/com/booklog/domain/auth/AuthService.kt

package com.booklog.domain.auth

import com.booklog.common.exception.BadRequestException
import com.booklog.common.exception.UnauthorizedException
import com.booklog.config.jwt.JwtProvider
import com.booklog.domain.user.User
import com.booklog.domain.user.UserService
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.security.SecureRandom
import java.time.LocalDateTime

/**
 * 인증 관련 비즈니스 로직
 */
@Service
class AuthService(
    private val otpRepository: OtpRepository,
    private val userService: UserService,
    private val jwtProvider: JwtProvider,
    @Value("\${otp.expiration}") private val otpExpiration: Long,
    @Value("\${otp.length}") private val otpLength: Int
) {
    private val random = SecureRandom()

    /**
     * OTP 요청 처리
     *
     * 1. 6자리 OTP 생성
     * 2. DB에 저장
     * 3. 이메일 발송 (MVP: 콘솔 출력)
     */
    @Transactional
    fun requestOtp(email: String): String {
        // 이메일 형식 검증
        if (!isValidEmail(email)) {
            throw BadRequestException("유효하지 않은 이메일 형식입니다.")
        }

        // OTP 생성
        val code = generateOtp()

        // 만료 시간 설정
        val expiresAt = LocalDateTime.now().plusSeconds(otpExpiration)

        // 저장
        val otpCode = OtpCode(
            email = email,
            code = code,
            expiresAt = expiresAt
        )
        otpRepository.save(otpCode)

        // 이메일 발송 (MVP: 콘솔 출력)
        // TODO: 실제 이메일 발송 구현
        println("====================================")
        println("[OTP] Email: $email")
        println("[OTP] Code: $code")
        println("[OTP] Expires at: $expiresAt")
        println("====================================")

        return code  // 테스트용 반환 (프로덕션에서는 제거)
    }

    /**
     * OTP 검증 및 로그인
     *
     * 1. OTP 검증
     * 2. 사용자 조회/생성
     * 3. JWT 발급
     */
    @Transactional
    fun verifyOtp(email: String, code: String): AuthResult {
        // OTP 조회
        val otpCode = otpRepository
            .findFirstByEmailAndVerifiedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
                email,
                LocalDateTime.now()
            ) ?: throw UnauthorizedException("유효한 인증 코드가 없습니다.")

        // 코드 일치 확인
        if (otpCode.code != code) {
            throw UnauthorizedException("인증 코드가 일치하지 않습니다.")
        }

        // OTP 사용 완료 처리
        otpCode.verified = true
        otpRepository.save(otpCode)

        // 사용자 조회 또는 생성
        val user = userService.findOrCreateByEmail(email)

        // JWT 발급
        val token = jwtProvider.createToken(
            userId = user.id.toString(),
            email = user.email
        )

        return AuthResult(user = user, token = token)
    }

    /**
     * OTP 생성 (6자리 숫자)
     */
    private fun generateOtp(): String {
        val sb = StringBuilder()
        repeat(otpLength) {
            sb.append(random.nextInt(10))
        }
        return sb.toString()
    }

    private fun isValidEmail(email: String): Boolean {
        val emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\$".toRegex()
        return email.matches(emailRegex)
    }
}

/**
 * 인증 결과 DTO
 */
data class AuthResult(
    val user: User,
    val token: String
)
```

---

## 6. Auth Controller 구현

```kotlin
// src/main/kotlin/com/booklog/api/auth/AuthController.kt

package com.booklog.api.auth

import com.booklog.domain.auth.AuthService
import jakarta.validation.Valid
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

/**
 * 인증 관련 API 컨트롤러
 *
 * 프론트엔드의 app/api/auth/ 폴더와 대응
 */
@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val authService: AuthService
) {

    /**
     * OTP 요청
     *
     * POST /api/auth/request-otp
     * Body: { "email": "user@example.com" }
     */
    @PostMapping("/request-otp")
    fun requestOtp(
        @Valid @RequestBody request: RequestOtpRequest
    ): ResponseEntity<RequestOtpResponse> {
        authService.requestOtp(request.email)

        return ResponseEntity.ok(
            RequestOtpResponse(message = "인증 코드가 전송되었습니다.")
        )
    }

    /**
     * OTP 검증 및 로그인
     *
     * POST /api/auth/verify-otp
     * Body: { "email": "user@example.com", "code": "123456" }
     */
    @PostMapping("/verify-otp")
    fun verifyOtp(
        @Valid @RequestBody request: VerifyOtpRequest
    ): ResponseEntity<VerifyOtpResponse> {
        val result = authService.verifyOtp(request.email, request.code)

        return ResponseEntity.ok(
            VerifyOtpResponse(
                user = UserResponse(
                    id = result.user.id.toString(),
                    email = result.user.email,
                    createdAt = result.user.createdAt.toString()
                ),
                token = result.token
            )
        )
    }
}

// DTO 클래스들

data class RequestOtpRequest(
    @field:NotBlank(message = "이메일을 입력해주세요.")
    @field:Email(message = "유효한 이메일 형식이 아닙니다.")
    val email: String
)

data class RequestOtpResponse(
    val message: String
)

data class VerifyOtpRequest(
    @field:NotBlank(message = "이메일을 입력해주세요.")
    @field:Email(message = "유효한 이메일 형식이 아닙니다.")
    val email: String,

    @field:NotBlank(message = "인증 코드를 입력해주세요.")
    val code: String
)

data class VerifyOtpResponse(
    val user: UserResponse,
    val token: String
)

data class UserResponse(
    val id: String,
    val email: String,
    val createdAt: String
)
```

---

## 7. Security 설정 업데이트

```kotlin
// src/main/kotlin/com/booklog/config/SecurityConfig.kt

package com.booklog.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpMethod
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.web.SecurityFilterChain

@Configuration
@EnableWebSecurity
class SecurityConfig {

    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        return http
            // CSRF 비활성화 (REST API)
            .csrf { it.disable() }

            // 세션 사용 안함 (JWT 사용)
            .sessionManagement { session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            }

            // 요청 권한 설정
            .authorizeHttpRequests { auth ->
                auth
                    // 인증 없이 접근 가능한 경로
                    .requestMatchers("/api/auth/**").permitAll()
                    .requestMatchers("/api/hello/**").permitAll()
                    .requestMatchers("/swagger-ui/**", "/api-docs/**").permitAll()

                    // 그 외 모든 요청은 인증 필요
                    .anyRequest().authenticated()
            }

            .build()
    }
}
```

---

## 8. API 테스트

### 8.1 OTP 요청 테스트

```bash
# OTP 요청
curl -X POST http://localhost:8080/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# 응답
{"message":"인증 코드가 전송되었습니다."}

# 콘솔에서 OTP 확인
# [OTP] Code: 123456
```

### 8.2 OTP 검증 테스트

```bash
# OTP 검증
curl -X POST http://localhost:8080/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "code": "123456"}'

# 응답
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "test@example.com",
    "createdAt": "2024-01-15T10:30:00"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 확인 사항

- [ ] OTP 요청 API 동작 확인
- [ ] 콘솔에 OTP 코드 출력 확인
- [ ] OTP 검증 및 JWT 발급 확인
- [ ] 발급된 JWT 토큰 [jwt.io](https://jwt.io)에서 디코딩 확인
- [ ] 잘못된 OTP로 요청 시 에러 응답 확인

## 다음 스텝

[Step 04: Group 도메인 구현](./step-04-group.md)
