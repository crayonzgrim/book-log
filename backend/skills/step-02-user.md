# Step 02: User 도메인 구현 (DDD + CQRS)

> 이 스텝에서는 DDD 패턴과 CQRS를 적용하여 User 도메인을 구현합니다.

## 학습 목표

- [ ] DDD Entity 패턴 (Factory Method)
- [ ] CQRS Repository 패턴 (Command/Query 분리)
- [ ] DTO 계층 분리 (Request → Command → Result → Response)
- [ ] Soft Delete 패턴

---

## 🎓 백엔드 아키텍처 이해하기

### 프론트엔드 vs 백엔드 데이터 흐름 비교

**프론트엔드 (Next.js)**
```
사용자 입력 → Zod 검증 → API 호출 → 응답 표시
```

**백엔드 (Spring Boot)**
```
HTTP 요청 → Controller → Service → Repository → DB
     ↓           ↓          ↓           ↓
  Request    Command     Entity      SQL
```

### 왜 이렇게 복잡하게 나누나요?

프론트엔드에서는 컴포넌트 하나에서 다 처리할 수도 있지만, 백엔드는 **관심사 분리**가 중요합니다:

| 계층 | 역할 | 프론트 비유 |
|-----|------|-----------|
| **Controller** | HTTP 요청/응답 처리 | `route.ts` (API Route) |
| **Service** | 비즈니스 로직 | 커스텀 훅의 로직 부분 |
| **Repository** | DB 접근 | `fetch()` 호출 |
| **Entity** | DB 테이블 매핑 | TypeScript interface |

---

## 📦 DTO(Data Transfer Object) 이해하기

### DTO가 뭔가요?

DTO는 **계층 간 데이터를 전달하는 객체**입니다.

**프론트엔드 비유:**
```typescript
// 프론트엔드에서도 비슷한 패턴을 씁니다
interface UserFormData { email: string }           // 폼 입력 (= Request)
interface CreateUserParams { email: string }       // API 호출용 (= Command)
interface UserApiResponse { id: string, email: string }  // API 응답 (= Response)
```

### 왜 DTO를 여러 개 만드나요?

**단일 객체 사용 시 문제:**
```kotlin
// ❌ 나쁜 예: 하나의 클래스로 모든 걸 처리
data class User(
    val id: String,           // DB 저장 시 필요
    val email: String,        // 모든 곳에서 필요
    @field:Email              // HTTP 검증 어노테이션이 Entity에?!
    val password: String      // 응답에 비밀번호가 노출됨!
)
```

**DTO 분리 시 장점:**
```kotlin
// ✅ 좋은 예: 역할별로 분리
UserCreateRequest   // HTTP 입력만 담당 (검증 어노테이션 O)
UserCreateCommand   // 비즈니스 로직용 (순수 데이터)
User                // DB 저장용 (Entity)
UserResponse        // HTTP 응답용 (민감 정보 제외)
```

---

## 📁 파일별 역할 상세 설명

### 1. UserCreateRequest.kt - HTTP 입력 담당

```
역할: 클라이언트가 보낸 JSON을 받아서 검증
위치: Controller에서 사용
```

**프론트엔드 비유:**
```typescript
// Zod 스키마와 같은 역할
const userCreateSchema = z.object({
  email: z.string().email("유효한 이메일이 아닙니다")
})
type UserCreateInput = z.infer<typeof userCreateSchema>
```

**코드 설명:**
```kotlin
data class UserCreateRequest(
    // @field:NotBlank = 빈 문자열 불가 (Zod의 .min(1)과 유사)
    @field:NotBlank(message = "이메일은 필수입니다.")
    // @field:Email = 이메일 형식 검증 (Zod의 .email()과 유사)
    @field:Email(message = "유효한 이메일 형식이 아닙니다.")
    val email: String
) {
    // Request → Command 변환 메서드
    // Controller에서 Service로 넘길 때 사용
    fun toCommand(): UserCreateCommand {
        return UserCreateCommand(email = this.email)
    }
}
```

### 2. UserCreateCommand.kt - 비즈니스 로직용 순수 데이터

```
역할: Service 레이어에서 사용하는 순수 데이터 객체
특징: HTTP 관련 어노테이션 없음 (순수 Kotlin 객체)
```

**왜 Request와 Command를 분리하나요?**

```kotlin
// Request: HTTP 의존성 있음
@field:Email  // jakarta.validation 패키지 (HTTP 관련)

// Command: HTTP 의존성 없음
data class UserCreateCommand(val email: String)  // 순수 데이터
```

**장점:**
1. Service 레이어가 HTTP에 의존하지 않음
2. 테스트하기 쉬움 (HTTP 없이 Service만 테스트 가능)
3. 다른 진입점(배치, 메시지큐)에서도 재사용 가능

### 3. User.kt (Entity) - DB 테이블과 매핑

```
역할: 데이터베이스 테이블과 1:1 매핑되는 객체
특징: @Entity 어노테이션으로 JPA가 관리
```

**프론트엔드 비유:**
```typescript
// TypeScript interface는 타입만 정의
interface User {
  id: string
  email: string
}

// Kotlin Entity는 실제 DB와 연결됨!
// User 객체를 save()하면 → INSERT SQL 실행
// User 객체를 조회하면 → SELECT SQL 실행
```

**Factory Method 패턴 설명:**
```kotlin
companion object {
    // 왜 생성자 대신 create() 메서드를 쓰나요?
    // 1. 생성 시 검증 로직을 한 곳에서 관리
    // 2. "User를 생성한다"는 의도가 명확함
    // 3. 프론트의 Zod .parse()와 유사한 패턴

    fun create(command: UserCreateCommand): User {
        // require = 조건이 false면 예외 발생
        // 프론트의 if (!valid) throw new Error()와 같음
        require(command.email.isNotBlank()) { "이메일은 필수입니다" }
        require(isValidEmail(command.email)) { "유효한 이메일이 아닙니다" }

        return User(
            id = UUID.randomUUID().toString(),  // 고유 ID 자동 생성
            email = command.email
        )
    }
}
```

### 4. UserCreateResult.kt - Service 반환값

```
역할: Service가 반환하는 결과를 래핑
특징: 나중에 추가 정보(메타데이터 등)를 담을 수 있음
```

**왜 Entity를 직접 반환하지 않나요?**

```kotlin
// ❌ Entity 직접 반환
fun createUser(): User  // Entity가 Controller까지 노출됨

// ✅ Result로 래핑
fun createUser(): UserCreateResult  // 필요한 정보만 선택적으로 전달
```

### 5. UserResponse.kt - HTTP 응답용

```
역할: 클라이언트에게 반환할 JSON 형태
특징: 민감 정보 제외, 필요한 필드만 포함
```

**프론트엔드 비유:**
```typescript
// API 응답 타입 정의
interface UserResponse {
  id: string
  email: string
  createdAt: string
  // password는 포함하지 않음!
  // deletedAt도 클라이언트에게 불필요
}
```

---

## 🔄 데이터 흐름 전체 그림

```
┌─────────────────────────────────────────────────────────────┐
│  1. 클라이언트 요청                                          │
│     POST /api/users { "email": "test@example.com" }         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Controller: UserCreateRequest                           │
│     - @Valid로 이메일 형식 검증                               │
│     - request.toCommand()로 Command 변환                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  3. Service: UserCreateCommand 받음                         │
│     - 중복 이메일 체크 (QueryRepository)                      │
│     - User.create(command) 호출                              │
│     - CommandRepository.save() 실행                          │
│     - UserCreateResult 반환                                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  4. Controller: UserResponse.from(result)                   │
│     - Result를 Response로 변환                                │
│     - JSON으로 직렬화되어 클라이언트에 전송                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  5. 클라이언트 응답                                          │
│     { "id": "uuid...", "email": "test@example.com", ... }   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📂 완성된 패키지 구조

```
src/main/kotlin/com/book_log/book_log/
├── domain/
│   └── user/
│       ├── User.kt                    # Entity (DB 매핑)
│       ├── dto/
│       │   ├── UserCreateRequest.kt   # HTTP 입력 (검증)
│       │   ├── UserCreateCommand.kt   # 도메인 명령 (순수)
│       │   ├── UserCreateResult.kt    # 서비스 출력
│       │   ├── UserResponse.kt        # HTTP 응답
│       │   └── UserView.kt            # 조회 전용 (선택)
│       ├── repository/
│       │   ├── UserCommandRepository.kt  # 쓰기 (INSERT/UPDATE/DELETE)
│       │   └── UserQueryRepository.kt    # 읽기 (SELECT)
│       └── UserService.kt             # 비즈니스 로직
└── common/
    └── exception/
        └── Exceptions.kt              # 커스텀 예외
```

---

## 🔀 CQRS 패턴 이해하기

### CQRS가 뭔가요?

**CQRS = Command Query Responsibility Segregation**
= 명령(쓰기)과 조회(읽기)의 책임 분리

**프론트엔드 비유:**
```typescript
// React Query의 useMutation vs useQuery와 비슷한 개념
const { mutate } = useMutation(createUser)  // 쓰기 (Command)
const { data } = useQuery(['user', id])     // 읽기 (Query)
```

### 왜 Repository를 두 개로 나누나요?

**단일 Repository 문제:**
```kotlin
interface UserRepository {
    fun save(user: User): User           // 쓰기
    fun findById(id: String): User?      // 읽기
    fun findByEmail(email: String): User? // 읽기
    fun delete(user: User)               // 쓰기
    fun findAllActive(): List<User>      // 읽기 (복잡한 조건)
}
// 👆 읽기/쓰기가 섞여 있어서 복잡해짐
```

**CQRS로 분리:**
```kotlin
// 쓰기만 담당 - 단순함
interface UserCommandRepository {
    fun save(user: User): User
    fun softDelete(id: String, deletedAt: LocalDateTime): Int
}

// 읽기만 담당 - 조회 최적화 가능
interface UserQueryRepository {
    fun findByIdActive(id: String): User?
    fun findByEmailActive(email: String): User?
    fun existsByEmailActive(email: String): Boolean
}
```

### CQRS의 장점

1. **읽기 최적화**: 조회용 쿼리를 자유롭게 튜닝 가능
2. **쓰기 단순화**: 변경 로직만 집중
3. **확장성**: 읽기/쓰기 서버를 분리할 수 있음 (대규모 시스템)

---

## 🗑️ Soft Delete 이해하기

### Hard Delete vs Soft Delete

| 방식 | SQL | 결과 |
|-----|-----|-----|
| **Hard Delete** | `DELETE FROM users WHERE id = 1` | 데이터 완전 삭제 |
| **Soft Delete** | `UPDATE users SET deleted_at = NOW() WHERE id = 1` | 삭제 표시만 |

### Soft Delete를 쓰는 이유

1. **데이터 복구**: 실수로 삭제해도 복구 가능
2. **감사 추적**: 언제 삭제됐는지 기록 남음
3. **연관 데이터**: 삭제된 사용자의 게시글 등 참조 유지

### 조회 시 주의점

```sql
-- ❌ 삭제된 데이터도 조회됨
SELECT * FROM users WHERE email = 'test@example.com'

-- ✅ 활성 데이터만 조회
SELECT * FROM users WHERE email = 'test@example.com' AND deleted_at IS NULL
```

---

## ✅ 생성할 파일 체크리스트

### 완료
- [x] `schema.sql` 수정 (deleted_at 추가)
- [x] `dto/UserCreateCommand.kt`
- [x] `User.kt` 수정 (Factory Method)
- [x] `dto/UserCreateRequest.kt`

### 남은 작업
- [ ] `dto/UserCreateResult.kt`
- [ ] `dto/UserResponse.kt`
- [ ] `dto/UserView.kt`
- [ ] `repository/UserCommandRepository.kt`
- [ ] `repository/UserQueryRepository.kt`
- [ ] 기존 `UserRepository.kt` 삭제
- [ ] `common/exception/Exceptions.kt`
- [ ] `UserService.kt` 수정
- [ ] `./gradlew build` 성공

---

## 다음 스텝

[Step 03: OTP 인증 시스템 구현](./step-03-auth.md)
