# Step 04: Group 도메인 구현

> 이 스텝에서는 모임(Group) 도메인과 JWT 인증 필터를 구현합니다.

## 학습 목표

- [ ] 다대다 관계 (N:M) 이해
- [ ] JWT 인증 필터 구현
- [ ] 현재 사용자 정보 가져오기
- [ ] Group CRUD API 구현

---

## 1. JWT 인증 필터 구현

### 1.1 인증 필터란?

모든 요청이 Controller에 도달하기 전에 JWT 토큰을 검증하는 필터입니다.

```
Request → [JWT Filter] → [Security Filter Chain] → Controller
             ↓
          토큰 검증
             ↓
          사용자 정보 추출
             ↓
          SecurityContext에 저장
```

### 1.2 JwtAuthenticationFilter

```kotlin
// src/main/kotlin/com/booklog/config/jwt/JwtAuthenticationFilter.kt

package com.booklog.config.jwt

import com.booklog.domain.user.UserService
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter
import java.util.UUID

/**
 * JWT 인증 필터
 *
 * 모든 요청에서 Authorization 헤더의 JWT 토큰을 검증하고,
 * 유효한 경우 SecurityContext에 인증 정보를 설정합니다.
 *
 * OncePerRequestFilter: 요청당 한 번만 실행되는 필터
 */
@Component
class JwtAuthenticationFilter(
    private val jwtProvider: JwtProvider,
    private val userService: UserService
) : OncePerRequestFilter() {

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain
    ) {
        try {
            // 헤더에서 토큰 추출
            val token = extractToken(request)

            if (token != null && jwtProvider.validateToken(token)) {
                // 토큰에서 사용자 ID 추출
                val userId = jwtProvider.getUserIdFromToken(token)
                val user = userService.findById(UUID.fromString(userId))

                // 인증 객체 생성
                val authentication = UsernamePasswordAuthenticationToken(
                    user,           // Principal: 현재 사용자
                    null,           // Credentials: 비밀번호 (JWT에서는 불필요)
                    emptyList()     // Authorities: 권한 목록
                )
                authentication.details = WebAuthenticationDetailsSource()
                    .buildDetails(request)

                // SecurityContext에 저장
                // 이후 컨트롤러에서 @AuthenticationPrincipal로 접근 가능
                SecurityContextHolder.getContext().authentication = authentication
            }
        } catch (e: Exception) {
            // 인증 실패 시 로그만 남기고 계속 진행
            // (permitAll 경로도 이 필터를 거치므로)
            logger.debug("JWT 인증 실패: ${e.message}")
        }

        // 다음 필터로 진행
        filterChain.doFilter(request, response)
    }

    /**
     * Authorization 헤더에서 Bearer 토큰 추출
     */
    private fun extractToken(request: HttpServletRequest): String? {
        val bearerToken = request.getHeader("Authorization")
        return if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            bearerToken.substring(7)
        } else {
            null
        }
    }
}
```

### 1.3 Security 설정에 필터 추가

```kotlin
// src/main/kotlin/com/booklog/config/SecurityConfig.kt

package com.booklog.config

import com.booklog.config.jwt.JwtAuthenticationFilter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter

@Configuration
@EnableWebSecurity
class SecurityConfig(
    private val jwtAuthenticationFilter: JwtAuthenticationFilter
) {

    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        return http
            .csrf { it.disable() }
            .sessionManagement { session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            }
            .authorizeHttpRequests { auth ->
                auth
                    .requestMatchers("/api/auth/**").permitAll()
                    .requestMatchers("/api/hello/**").permitAll()
                    .requestMatchers("/api/books/search/**").permitAll()
                    .requestMatchers("/swagger-ui/**", "/api-docs/**").permitAll()
                    .anyRequest().authenticated()
            }
            // JWT 필터 추가
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter::class.java
            )
            .build()
    }
}
```

### 1.4 현재 사용자 가져오기 헬퍼

```kotlin
// src/main/kotlin/com/booklog/common/security/CurrentUser.kt

package com.booklog.common.security

import com.booklog.domain.user.User
import org.springframework.security.core.annotation.AuthenticationPrincipal

/**
 * 현재 인증된 사용자를 주입받는 커스텀 어노테이션
 *
 * 사용법:
 * @GetMapping("/me")
 * fun getMe(@CurrentUser user: User): UserResponse { ... }
 */
@Target(AnnotationTarget.VALUE_PARAMETER)
@Retention(AnnotationRetention.RUNTIME)
@AuthenticationPrincipal
annotation class CurrentUser
```

---

## 2. Group Entity 구현

### 2.1 다대다 관계 이해

```
User ←――N:M――→ Group

한 사용자는 여러 모임에 참여 가능
한 모임은 여러 사용자를 포함 가능

이를 위해 중간 테이블 필요:
group_members (user_id, group_id)
```

### 2.2 Group Entity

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
    var name: String,

    /**
     * 6자리 초대 코드
     * 모임 참여 시 사용
     */
    @Column(unique = true, nullable = false, length = 6)
    val inviteCode: String,

    /**
     * 모임 생성자
     * ManyToOne: 여러 모임이 한 사용자에 의해 생성될 수 있음
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    val createdBy: User,

    /**
     * 모임 멤버들
     *
     * ManyToMany: 다대다 관계
     * JoinTable: 중간 테이블 정의
     *
     * 자동 생성되는 SQL:
     * CREATE TABLE group_members (
     *   group_id UUID NOT NULL,
     *   user_id UUID NOT NULL,
     *   PRIMARY KEY (group_id, user_id)
     * );
     */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "group_members",
        joinColumns = [JoinColumn(name = "group_id")],
        inverseJoinColumns = [JoinColumn(name = "user_id")]
    )
    val members: MutableSet<User> = mutableSetOf(),

    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    /**
     * 멤버 추가
     */
    fun addMember(user: User) {
        members.add(user)
    }

    /**
     * 멤버 여부 확인
     */
    fun isMember(user: User): Boolean {
        return members.contains(user)
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Group) return false
        return id == other.id
    }

    override fun hashCode(): Int = id?.hashCode() ?: 0
}
```

### 2.3 GroupRepository

```kotlin
// src/main/kotlin/com/booklog/domain/group/GroupRepository.kt

package com.booklog.domain.group

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

interface GroupRepository : JpaRepository<Group, UUID> {

    /**
     * 초대 코드로 그룹 조회
     */
    fun findByInviteCode(inviteCode: String): Group?

    /**
     * 초대 코드 존재 여부
     */
    fun existsByInviteCode(inviteCode: String): Boolean

    /**
     * 사용자가 속한 모든 그룹 조회
     *
     * JPQL: Entity 이름과 필드명 사용
     * :user = 파라미터 바인딩
     */
    @Query("SELECT g FROM Group g JOIN g.members m WHERE m.id = :userId")
    fun findByMemberId(userId: UUID): List<Group>

    /**
     * 그룹 조회 시 멤버도 함께 로딩 (N+1 방지)
     */
    @Query("SELECT g FROM Group g LEFT JOIN FETCH g.members WHERE g.id = :id")
    fun findByIdWithMembers(id: UUID): Group?
}
```

---

## 3. GroupService 구현

```kotlin
// src/main/kotlin/com/booklog/domain/group/GroupService.kt

package com.booklog.domain.group

import com.booklog.common.exception.BadRequestException
import com.booklog.common.exception.ForbiddenException
import com.booklog.common.exception.NotFoundException
import com.booklog.domain.user.User
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.security.SecureRandom
import java.util.UUID

@Service
class GroupService(
    private val groupRepository: GroupRepository
) {
    private val random = SecureRandom()

    /**
     * 모임 생성
     */
    @Transactional
    fun createGroup(name: String, creator: User): Group {
        if (name.isBlank()) {
            throw BadRequestException("모임 이름을 입력해주세요.")
        }

        // 고유한 초대 코드 생성
        var inviteCode: String
        do {
            inviteCode = generateInviteCode()
        } while (groupRepository.existsByInviteCode(inviteCode))

        val group = Group(
            name = name.trim(),
            inviteCode = inviteCode,
            createdBy = creator
        )

        // 생성자를 멤버로 추가
        group.addMember(creator)

        return groupRepository.save(group)
    }

    /**
     * 초대 코드로 모임 참여
     */
    @Transactional
    fun joinGroup(inviteCode: String, user: User): Group {
        val group = groupRepository.findByInviteCode(inviteCode.uppercase())
            ?: throw NotFoundException("모임", inviteCode)

        if (group.isMember(user)) {
            throw BadRequestException("이미 참여한 모임입니다.")
        }

        group.addMember(user)
        return groupRepository.save(group)
    }

    /**
     * 내 모임 목록 조회
     */
    @Transactional(readOnly = true)
    fun getMyGroups(user: User): List<Group> {
        return groupRepository.findByMemberId(user.id!!)
    }

    /**
     * 모임 상세 조회
     */
    @Transactional(readOnly = true)
    fun getGroup(groupId: UUID, user: User): Group {
        val group = groupRepository.findByIdWithMembers(groupId)
            ?: throw NotFoundException("모임", groupId.toString())

        // 멤버만 조회 가능
        if (!group.isMember(user)) {
            throw ForbiddenException("모임에 참여해야 조회할 수 있습니다.")
        }

        return group
    }

    /**
     * 6자리 초대 코드 생성
     * 혼동하기 쉬운 문자(0, O, 1, I, L) 제외
     */
    private fun generateInviteCode(): String {
        val chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
        return (1..6)
            .map { chars[random.nextInt(chars.length)] }
            .joinToString("")
    }
}
```

---

## 4. GroupController 구현

```kotlin
// src/main/kotlin/com/booklog/api/group/GroupController.kt

package com.booklog.api.group

import com.booklog.common.security.CurrentUser
import com.booklog.domain.group.GroupService
import com.booklog.domain.user.User
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/groups")
class GroupController(
    private val groupService: GroupService
) {

    /**
     * 모임 생성
     * POST /api/groups
     */
    @PostMapping
    fun createGroup(
        @Valid @RequestBody request: CreateGroupRequest,
        @CurrentUser user: User
    ): ResponseEntity<GroupResponse> {
        val group = groupService.createGroup(request.name, user)
        return ResponseEntity.ok(GroupResponse.from(group))
    }

    /**
     * 초대 코드로 모임 참여
     * POST /api/groups/join
     */
    @PostMapping("/join")
    fun joinGroup(
        @Valid @RequestBody request: JoinGroupRequest,
        @CurrentUser user: User
    ): ResponseEntity<GroupResponse> {
        val group = groupService.joinGroup(request.inviteCode, user)
        return ResponseEntity.ok(GroupResponse.from(group))
    }

    /**
     * 내 모임 목록
     * GET /api/groups/my
     */
    @GetMapping("/my")
    fun getMyGroups(
        @CurrentUser user: User
    ): ResponseEntity<List<GroupResponse>> {
        val groups = groupService.getMyGroups(user)
        return ResponseEntity.ok(groups.map { GroupResponse.from(it) })
    }

    /**
     * 모임 상세
     * GET /api/groups/{id}
     */
    @GetMapping("/{id}")
    fun getGroup(
        @PathVariable id: UUID,
        @CurrentUser user: User
    ): ResponseEntity<GroupDetailResponse> {
        val group = groupService.getGroup(id, user)
        return ResponseEntity.ok(GroupDetailResponse.from(group))
    }
}

// DTO 클래스들

data class CreateGroupRequest(
    @field:NotBlank(message = "모임 이름을 입력해주세요.")
    val name: String
)

data class JoinGroupRequest(
    @field:NotBlank(message = "초대 코드를 입력해주세요.")
    val inviteCode: String
)

data class GroupResponse(
    val id: String,
    val name: String,
    val inviteCode: String,
    val createdBy: String,
    val createdAt: String
) {
    companion object {
        fun from(group: com.booklog.domain.group.Group) = GroupResponse(
            id = group.id.toString(),
            name = group.name,
            inviteCode = group.inviteCode,
            createdBy = group.createdBy.id.toString(),
            createdAt = group.createdAt.toString()
        )
    }
}

data class GroupDetailResponse(
    val id: String,
    val name: String,
    val inviteCode: String,
    val createdBy: String,
    val createdAt: String,
    val members: List<MemberResponse>,
    val memberCount: Int
) {
    companion object {
        fun from(group: com.booklog.domain.group.Group) = GroupDetailResponse(
            id = group.id.toString(),
            name = group.name,
            inviteCode = group.inviteCode,
            createdBy = group.createdBy.id.toString(),
            createdAt = group.createdAt.toString(),
            members = group.members.map { MemberResponse(it.id.toString(), it.email) },
            memberCount = group.members.size
        )
    }
}

data class MemberResponse(
    val id: String,
    val email: String
)
```

---

## 5. API 테스트

### 5.1 토큰으로 인증된 요청

```bash
# 먼저 로그인하여 토큰 획득
TOKEN="eyJhbGciOiJIUzI1NiIs..."

# 모임 생성
curl -X POST http://localhost:8080/api/groups \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "독서모임 A"}'

# 응답
{
  "id": "...",
  "name": "독서모임 A",
  "inviteCode": "ABC123",
  ...
}

# 내 모임 목록
curl http://localhost:8080/api/groups/my \
  -H "Authorization: Bearer $TOKEN"

# 모임 참여
curl -X POST http://localhost:8080/api/groups/join \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"inviteCode": "ABC123"}'
```

---

## 확인 사항

- [ ] JWT 인증 필터 동작 확인
- [ ] 토큰 없이 요청 시 401 응답
- [ ] 모임 생성 API 동작
- [ ] 초대 코드로 모임 참여
- [ ] 내 모임 목록 조회
- [ ] 모임 상세 조회 (멤버 정보 포함)

## 다음 스텝

[Step 05: Book 검색 API 연동](./step-05-book.md)
