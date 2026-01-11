# Step 06: ReadingLog 구현

> 이 스텝에서는 독서 기록(ReadingLog) 도메인을 구현합니다.

## 학습 목표

- [ ] Enum 타입 활용
- [ ] 복합 조건 쿼리 작성
- [ ] DTO 변환 패턴 심화
- [ ] CRUD API 구현

---

## 1. ReadingLog Entity

```kotlin
// src/main/kotlin/com/booklog/domain/readinglog/ReadingLog.kt

package com.booklog.domain.readinglog

import com.booklog.domain.book.Book
import com.booklog.domain.group.Group
import com.booklog.domain.user.User
import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * 독서 상태
 */
enum class ReadingStatus {
    READING,   // 읽는 중
    STOPPED,   // 중단
    FINISHED   // 완독
}

/**
 * 진행도 타입
 */
enum class ProgressType {
    PAGE,      // 페이지 수
    PERCENT    // 퍼센트
}

/**
 * 독서 기록 엔티티
 *
 * 사용자가 책을 읽는 상태와 진행도를 기록합니다.
 */
@Entity
@Table(
    name = "reading_logs",
    indexes = [
        Index(name = "idx_reading_logs_user", columnList = "user_id"),
        Index(name = "idx_reading_logs_group", columnList = "group_id"),
        Index(name = "idx_reading_logs_book", columnList = "book_id")
    ],
    uniqueConstraints = [
        // 한 사용자가 같은 그룹에서 같은 책에 대해 하나의 기록만 가능
        UniqueConstraint(columnNames = ["user_id", "group_id", "book_id"])
    ]
)
class ReadingLog(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    val user: User,

    /**
     * 공유된 그룹 (null이면 개인 기록)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    var group: Group? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    val book: Book,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: ReadingStatus = ReadingStatus.READING,

    @Column(nullable = false)
    var progressValue: Int = 0,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var progressType: ProgressType = ProgressType.PERCENT,

    @Column(length = 500)
    var memo: String = "",

    val createdAt: LocalDateTime = LocalDateTime.now(),

    var updatedAt: LocalDateTime = LocalDateTime.now()
) {
    /**
     * 기록 업데이트
     */
    fun update(
        status: ReadingStatus? = null,
        progressValue: Int? = null,
        progressType: ProgressType? = null,
        memo: String? = null
    ) {
        status?.let { this.status = it }
        progressValue?.let { this.progressValue = it }
        progressType?.let { this.progressType = it }
        memo?.let { this.memo = it }
        this.updatedAt = LocalDateTime.now()
    }

    /**
     * 그룹에 공유
     */
    fun shareToGroup(group: Group) {
        this.group = group
        this.updatedAt = LocalDateTime.now()
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is ReadingLog) return false
        return id == other.id
    }

    override fun hashCode(): Int = id?.hashCode() ?: 0
}
```

---

## 2. ReadingLogRepository

```kotlin
// src/main/kotlin/com/booklog/domain/readinglog/ReadingLogRepository.kt

package com.booklog.domain.readinglog

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

interface ReadingLogRepository : JpaRepository<ReadingLog, UUID> {

    /**
     * 사용자의 모든 독서 기록 조회
     */
    @Query("""
        SELECT rl FROM ReadingLog rl
        JOIN FETCH rl.book
        WHERE rl.user.id = :userId
        ORDER BY rl.updatedAt DESC
    """)
    fun findByUserIdWithBook(userId: UUID): List<ReadingLog>

    /**
     * 그룹의 모든 독서 기록 조회 (멤버별)
     */
    @Query("""
        SELECT rl FROM ReadingLog rl
        JOIN FETCH rl.book
        JOIN FETCH rl.user
        WHERE rl.group.id = :groupId
        ORDER BY rl.updatedAt DESC
    """)
    fun findByGroupIdWithBookAndUser(groupId: UUID): List<ReadingLog>

    /**
     * 특정 사용자의 특정 그룹 내 특정 책 기록 조회
     */
    fun findByUserIdAndGroupIdAndBookId(
        userId: UUID,
        groupId: UUID?,
        bookId: UUID
    ): ReadingLog?

    /**
     * 특정 사용자의 특정 책 기록 (그룹 무관)
     */
    fun findByUserIdAndBookId(userId: UUID, bookId: UUID): ReadingLog?

    /**
     * 그룹 내 특정 책의 모든 기록
     */
    @Query("""
        SELECT rl FROM ReadingLog rl
        JOIN FETCH rl.user
        WHERE rl.group.id = :groupId AND rl.book.id = :bookId
    """)
    fun findByGroupIdAndBookIdWithUser(groupId: UUID, bookId: UUID): List<ReadingLog>
}
```

---

## 3. ReadingLogService

```kotlin
// src/main/kotlin/com/booklog/domain/readinglog/ReadingLogService.kt

package com.booklog.domain.readinglog

import com.booklog.common.exception.BadRequestException
import com.booklog.common.exception.ForbiddenException
import com.booklog.common.exception.NotFoundException
import com.booklog.domain.book.BookService
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.group.GroupService
import com.booklog.domain.user.User
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class ReadingLogService(
    private val readingLogRepository: ReadingLogRepository,
    private val bookService: BookService,
    private val groupService: GroupService
) {

    /**
     * 독서 기록 생성
     */
    @Transactional
    fun createReadingLog(
        user: User,
        bookSearchResult: BookSearchResult,
        groupId: UUID?,
        status: ReadingStatus,
        progressValue: Int,
        progressType: ProgressType,
        memo: String?
    ): ReadingLog {
        // 책 조회 또는 생성
        val book = bookService.findOrCreateByIsbn(bookSearchResult)

        // 그룹 검증 (있는 경우)
        val group = groupId?.let { gid ->
            val g = groupService.getGroup(gid, user)
            if (!g.isMember(user)) {
                throw ForbiddenException("모임 멤버만 기록을 작성할 수 있습니다.")
            }
            g
        }

        // 중복 검사
        val existing = readingLogRepository.findByUserIdAndGroupIdAndBookId(
            user.id!!, groupId, book.id!!
        )
        if (existing != null) {
            throw BadRequestException("이미 해당 책에 대한 기록이 있습니다.")
        }

        // 생성
        val readingLog = ReadingLog(
            user = user,
            group = group,
            book = book,
            status = status,
            progressValue = progressValue,
            progressType = progressType,
            memo = memo ?: ""
        )

        return readingLogRepository.save(readingLog)
    }

    /**
     * 독서 기록 수정
     */
    @Transactional
    fun updateReadingLog(
        logId: UUID,
        user: User,
        status: ReadingStatus?,
        progressValue: Int?,
        progressType: ProgressType?,
        memo: String?
    ): ReadingLog {
        val log = findById(logId)

        // 본인 기록만 수정 가능
        if (log.user.id != user.id) {
            throw ForbiddenException("본인의 기록만 수정할 수 있습니다.")
        }

        log.update(status, progressValue, progressType, memo)
        return readingLogRepository.save(log)
    }

    /**
     * 그룹에 공유
     */
    @Transactional
    fun shareToGroup(logId: UUID, groupId: UUID, user: User): ReadingLog {
        val log = findById(logId)

        if (log.user.id != user.id) {
            throw ForbiddenException("본인의 기록만 공유할 수 있습니다.")
        }

        val group = groupService.getGroup(groupId, user)
        log.shareToGroup(group)

        return readingLogRepository.save(log)
    }

    /**
     * 내 독서 기록 목록
     */
    @Transactional(readOnly = true)
    fun getMyReadingLogs(user: User): List<ReadingLog> {
        return readingLogRepository.findByUserIdWithBook(user.id!!)
    }

    /**
     * 그룹 독서 기록 목록
     */
    @Transactional(readOnly = true)
    fun getGroupReadingLogs(groupId: UUID, user: User): List<ReadingLog> {
        // 멤버 검증
        groupService.getGroup(groupId, user)

        return readingLogRepository.findByGroupIdWithBookAndUser(groupId)
    }

    /**
     * 기록 조회
     */
    @Transactional(readOnly = true)
    fun findById(id: UUID): ReadingLog {
        return readingLogRepository.findById(id)
            .orElseThrow { NotFoundException("독서 기록", id.toString()) }
    }

    /**
     * 기록 삭제
     */
    @Transactional
    fun deleteReadingLog(logId: UUID, user: User) {
        val log = findById(logId)

        if (log.user.id != user.id) {
            throw ForbiddenException("본인의 기록만 삭제할 수 있습니다.")
        }

        readingLogRepository.delete(log)
    }
}
```

---

## 4. ReadingLogController

```kotlin
// src/main/kotlin/com/booklog/api/readinglog/ReadingLogController.kt

package com.booklog.api.readinglog

import com.booklog.common.security.CurrentUser
import com.booklog.domain.book.BookSource
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.readinglog.ProgressType
import com.booklog.domain.readinglog.ReadingLog
import com.booklog.domain.readinglog.ReadingLogService
import com.booklog.domain.readinglog.ReadingStatus
import com.booklog.domain.user.User
import jakarta.validation.Valid
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/reading-logs")
class ReadingLogController(
    private val readingLogService: ReadingLogService
) {

    /**
     * 독서 기록 생성
     * POST /api/reading-logs
     */
    @PostMapping
    fun createReadingLog(
        @Valid @RequestBody request: CreateReadingLogRequest,
        @CurrentUser user: User
    ): ResponseEntity<ReadingLogResponse> {
        val bookSearchResult = BookSearchResult(
            externalId = request.bookExternalId,
            title = request.bookTitle,
            author = request.bookAuthor,
            isbn = request.bookIsbn,
            thumbnailUrl = request.bookThumbnailUrl,
            source = BookSource.valueOf(request.bookSource)
        )

        val log = readingLogService.createReadingLog(
            user = user,
            bookSearchResult = bookSearchResult,
            groupId = request.groupId?.let { UUID.fromString(it) },
            status = ReadingStatus.valueOf(request.status),
            progressValue = request.progressValue,
            progressType = ProgressType.valueOf(request.progressType),
            memo = request.memo
        )

        return ResponseEntity.ok(ReadingLogResponse.from(log))
    }

    /**
     * 독서 기록 수정
     * PUT /api/reading-logs/{id}
     */
    @PutMapping("/{id}")
    fun updateReadingLog(
        @PathVariable id: UUID,
        @Valid @RequestBody request: UpdateReadingLogRequest,
        @CurrentUser user: User
    ): ResponseEntity<ReadingLogResponse> {
        val log = readingLogService.updateReadingLog(
            logId = id,
            user = user,
            status = request.status?.let { ReadingStatus.valueOf(it) },
            progressValue = request.progressValue,
            progressType = request.progressType?.let { ProgressType.valueOf(it) },
            memo = request.memo
        )

        return ResponseEntity.ok(ReadingLogResponse.from(log))
    }

    /**
     * 그룹에 공유
     * POST /api/reading-logs/{id}/share
     */
    @PostMapping("/{id}/share")
    fun shareToGroup(
        @PathVariable id: UUID,
        @Valid @RequestBody request: ShareToGroupRequest,
        @CurrentUser user: User
    ): ResponseEntity<ReadingLogResponse> {
        val log = readingLogService.shareToGroup(
            logId = id,
            groupId = UUID.fromString(request.groupId),
            user = user
        )

        return ResponseEntity.ok(ReadingLogResponse.from(log))
    }

    /**
     * 내 독서 기록 목록
     * GET /api/reading-logs/my
     */
    @GetMapping("/my")
    fun getMyReadingLogs(
        @CurrentUser user: User
    ): ResponseEntity<List<ReadingLogWithBookResponse>> {
        val logs = readingLogService.getMyReadingLogs(user)
        return ResponseEntity.ok(logs.map { ReadingLogWithBookResponse.from(it) })
    }

    /**
     * 그룹 독서 기록 목록
     * GET /api/groups/{groupId}/reading-logs
     */
    @GetMapping("/groups/{groupId}")
    fun getGroupReadingLogs(
        @PathVariable groupId: UUID,
        @CurrentUser user: User
    ): ResponseEntity<List<ReadingLogWithBookAndUserResponse>> {
        val logs = readingLogService.getGroupReadingLogs(groupId, user)
        return ResponseEntity.ok(logs.map { ReadingLogWithBookAndUserResponse.from(it) })
    }

    /**
     * 기록 삭제
     * DELETE /api/reading-logs/{id}
     */
    @DeleteMapping("/{id}")
    fun deleteReadingLog(
        @PathVariable id: UUID,
        @CurrentUser user: User
    ): ResponseEntity<Void> {
        readingLogService.deleteReadingLog(id, user)
        return ResponseEntity.noContent().build()
    }
}

// DTO 클래스들

data class CreateReadingLogRequest(
    val groupId: String? = null,

    @field:NotBlank
    val bookExternalId: String,
    @field:NotBlank
    val bookTitle: String,
    @field:NotBlank
    val bookAuthor: String,
    @field:NotBlank
    val bookIsbn: String,
    val bookThumbnailUrl: String? = null,
    @field:NotBlank
    val bookSource: String,

    @field:NotBlank
    val status: String,

    @field:NotNull
    @field:Min(0)
    @field:Max(100)
    val progressValue: Int,

    @field:NotBlank
    val progressType: String,

    val memo: String? = null
)

data class UpdateReadingLogRequest(
    val status: String? = null,

    @field:Min(0)
    @field:Max(100)
    val progressValue: Int? = null,

    val progressType: String? = null,
    val memo: String? = null
)

data class ShareToGroupRequest(
    @field:NotBlank
    val groupId: String
)

data class ReadingLogResponse(
    val id: String,
    val userId: String,
    val groupId: String?,
    val bookId: String,
    val status: String,
    val progressValue: Int,
    val progressType: String,
    val memo: String,
    val updatedAt: String
) {
    companion object {
        fun from(log: ReadingLog) = ReadingLogResponse(
            id = log.id.toString(),
            userId = log.user.id.toString(),
            groupId = log.group?.id?.toString(),
            bookId = log.book.id.toString(),
            status = log.status.name,
            progressValue = log.progressValue,
            progressType = log.progressType.name,
            memo = log.memo,
            updatedAt = log.updatedAt.toString()
        )
    }
}

data class ReadingLogWithBookResponse(
    val id: String,
    val userId: String,
    val groupId: String?,
    val status: String,
    val progressValue: Int,
    val progressType: String,
    val memo: String,
    val updatedAt: String,
    val book: BookInfo
) {
    companion object {
        fun from(log: ReadingLog) = ReadingLogWithBookResponse(
            id = log.id.toString(),
            userId = log.user.id.toString(),
            groupId = log.group?.id?.toString(),
            status = log.status.name,
            progressValue = log.progressValue,
            progressType = log.progressType.name,
            memo = log.memo,
            updatedAt = log.updatedAt.toString(),
            book = BookInfo(
                id = log.book.id.toString(),
                title = log.book.title,
                author = log.book.author,
                thumbnailUrl = log.book.thumbnailUrl
            )
        )
    }
}

data class ReadingLogWithBookAndUserResponse(
    val id: String,
    val status: String,
    val progressValue: Int,
    val progressType: String,
    val memo: String,
    val updatedAt: String,
    val book: BookInfo,
    val user: UserInfo
) {
    companion object {
        fun from(log: ReadingLog) = ReadingLogWithBookAndUserResponse(
            id = log.id.toString(),
            status = log.status.name,
            progressValue = log.progressValue,
            progressType = log.progressType.name,
            memo = log.memo,
            updatedAt = log.updatedAt.toString(),
            book = BookInfo(
                id = log.book.id.toString(),
                title = log.book.title,
                author = log.book.author,
                thumbnailUrl = log.book.thumbnailUrl
            ),
            user = UserInfo(
                id = log.user.id.toString(),
                email = log.user.email
            )
        )
    }
}

data class BookInfo(
    val id: String,
    val title: String,
    val author: String,
    val thumbnailUrl: String?
)

data class UserInfo(
    val id: String,
    val email: String
)
```

---

## 5. Group Controller에 엔드포인트 추가

```kotlin
// GroupController에 추가

/**
 * 그룹 독서 기록 목록
 * GET /api/groups/{id}/reading-logs
 */
@GetMapping("/{id}/reading-logs")
fun getGroupReadingLogs(
    @PathVariable id: UUID,
    @CurrentUser user: User
): ResponseEntity<List<ReadingLogWithBookAndUserResponse>> {
    val logs = readingLogService.getGroupReadingLogs(id, user)
    return ResponseEntity.ok(logs.map { ReadingLogWithBookAndUserResponse.from(it) })
}
```

---

## 확인 사항

- [ ] 독서 기록 생성 API
- [ ] 기록 수정/삭제 API
- [ ] 내 기록 목록 조회
- [ ] 그룹 기록 목록 조회
- [ ] 그룹에 공유 기능

## 다음 스텝

[Step 07: Vote 시스템 구현](./step-07-vote.md)
