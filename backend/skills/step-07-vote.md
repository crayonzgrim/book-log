# Step 07: Vote 시스템 구현

> 이 스텝에서는 다음에 읽을 책 투표 시스템을 구현합니다.

## 학습 목표

- [ ] 집계 쿼리 작성 (GROUP BY, COUNT)
- [ ] Toggle 패턴 (투표/취소)
- [ ] 복합 Primary Key
- [ ] 응답 DTO 집계 처리

---

## 1. Vote Entity

```kotlin
// src/main/kotlin/com/booklog/domain/vote/Vote.kt

package com.booklog.domain.vote

import com.booklog.domain.book.Book
import com.booklog.domain.group.Group
import com.booklog.domain.user.User
import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * 투표 엔티티
 *
 * 그룹 내에서 다음에 읽을 책을 투표합니다.
 * 한 사용자는 한 그룹에서 한 책에 한 번만 투표 가능합니다.
 */
@Entity
@Table(
    name = "votes",
    uniqueConstraints = [
        UniqueConstraint(columnNames = ["group_id", "book_id", "user_id"])
    ]
)
class Vote(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    val group: Group,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    val book: Book,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    val user: User,

    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Vote) return false
        return id == other.id
    }

    override fun hashCode(): Int = id?.hashCode() ?: 0
}
```

---

## 2. VoteRepository

```kotlin
// src/main/kotlin/com/booklog/domain/vote/VoteRepository.kt

package com.booklog.domain.vote

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

interface VoteRepository : JpaRepository<Vote, UUID> {

    /**
     * 사용자가 해당 그룹에서 해당 책에 투표했는지 확인
     */
    fun existsByGroupIdAndBookIdAndUserId(
        groupId: UUID,
        bookId: UUID,
        userId: UUID
    ): Boolean

    /**
     * 특정 투표 조회
     */
    fun findByGroupIdAndBookIdAndUserId(
        groupId: UUID,
        bookId: UUID,
        userId: UUID
    ): Vote?

    /**
     * 그룹 내 모든 투표 조회
     */
    fun findByGroupId(groupId: UUID): List<Vote>

    /**
     * 그룹 내 책별 투표 수 집계
     *
     * 결과: [[bookId, voteCount], ...]
     */
    @Query("""
        SELECT v.book.id, COUNT(v) as voteCount
        FROM Vote v
        WHERE v.group.id = :groupId
        GROUP BY v.book.id
        ORDER BY voteCount DESC
    """)
    fun countVotesByGroupId(groupId: UUID): List<Array<Any>>

    /**
     * 그룹 내 투표된 모든 책 조회 (투표 수 포함)
     */
    @Query("""
        SELECT v.book, COUNT(v) as voteCount
        FROM Vote v
        WHERE v.group.id = :groupId
        GROUP BY v.book
        ORDER BY voteCount DESC
    """)
    fun findBooksWithVoteCount(groupId: UUID): List<Array<Any>>

    /**
     * 사용자가 그룹에서 투표한 책 ID 목록
     */
    @Query("""
        SELECT v.book.id
        FROM Vote v
        WHERE v.group.id = :groupId AND v.user.id = :userId
    """)
    fun findBookIdsByGroupIdAndUserId(groupId: UUID, userId: UUID): List<UUID>
}
```

---

## 3. VoteService

```kotlin
// src/main/kotlin/com/booklog/domain/vote/VoteService.kt

package com.booklog.domain.vote

import com.booklog.common.exception.BadRequestException
import com.booklog.common.exception.ForbiddenException
import com.booklog.common.exception.NotFoundException
import com.booklog.domain.book.Book
import com.booklog.domain.book.BookService
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.group.GroupService
import com.booklog.domain.user.User
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class VoteService(
    private val voteRepository: VoteRepository,
    private val groupService: GroupService,
    private val bookService: BookService
) {

    /**
     * 투표하기 (후보 등록 + 투표)
     *
     * 아직 후보에 없는 책이면 자동으로 추가됩니다.
     */
    @Transactional
    fun vote(
        groupId: UUID,
        bookSearchResult: BookSearchResult,
        user: User
    ): Vote {
        // 그룹 멤버 확인
        val group = groupService.getGroup(groupId, user)
        if (!group.isMember(user)) {
            throw ForbiddenException("모임 멤버만 투표할 수 있습니다.")
        }

        // 책 조회 또는 생성
        val book = bookService.findOrCreateByIsbn(bookSearchResult)

        // 이미 투표했는지 확인
        if (voteRepository.existsByGroupIdAndBookIdAndUserId(groupId, book.id!!, user.id!!)) {
            throw BadRequestException("이미 투표한 책입니다.")
        }

        // 투표 생성
        val vote = Vote(
            group = group,
            book = book,
            user = user
        )

        return voteRepository.save(vote)
    }

    /**
     * 투표 취소
     */
    @Transactional
    fun unvote(groupId: UUID, bookId: UUID, user: User) {
        val vote = voteRepository.findByGroupIdAndBookIdAndUserId(groupId, bookId, user.id!!)
            ?: throw NotFoundException("투표", "$groupId-$bookId")

        voteRepository.delete(vote)
    }

    /**
     * 투표 토글 (투표 ↔ 취소)
     */
    @Transactional
    fun toggleVote(
        groupId: UUID,
        bookSearchResult: BookSearchResult,
        user: User
    ): Boolean {
        val book = bookService.findOrCreateByIsbn(bookSearchResult)
        val existingVote = voteRepository.findByGroupIdAndBookIdAndUserId(
            groupId, book.id!!, user.id!!
        )

        return if (existingVote != null) {
            voteRepository.delete(existingVote)
            false  // 투표 취소됨
        } else {
            vote(groupId, bookSearchResult, user)
            true   // 투표됨
        }
    }

    /**
     * 투표 후보 목록 조회 (투표 수 포함)
     */
    @Transactional(readOnly = true)
    fun getCandidates(groupId: UUID, user: User): List<VoteCandidate> {
        // 그룹 멤버 확인
        groupService.getGroup(groupId, user)

        // 사용자가 투표한 책 ID 목록
        val userVotedBookIds = voteRepository
            .findBookIdsByGroupIdAndUserId(groupId, user.id!!)
            .toSet()

        // 책별 투표 수 집계
        val results = voteRepository.findBooksWithVoteCount(groupId)

        return results.map { row ->
            val book = row[0] as Book
            val voteCount = (row[1] as Long).toInt()

            VoteCandidate(
                book = book,
                voteCount = voteCount,
                hasUserVoted = userVotedBookIds.contains(book.id)
            )
        }
    }
}

/**
 * 투표 후보 정보
 */
data class VoteCandidate(
    val book: Book,
    val voteCount: Int,
    val hasUserVoted: Boolean
)
```

---

## 4. VoteController

```kotlin
// src/main/kotlin/com/booklog/api/vote/VoteController.kt

package com.booklog.api.vote

import com.booklog.common.security.CurrentUser
import com.booklog.domain.book.BookSource
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.user.User
import com.booklog.domain.vote.VoteCandidate
import com.booklog.domain.vote.VoteService
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/groups/{groupId}/votes")
class VoteController(
    private val voteService: VoteService
) {

    /**
     * 투표 후보 목록 조회
     * GET /api/groups/{groupId}/votes/candidates
     */
    @GetMapping("/candidates")
    fun getCandidates(
        @PathVariable groupId: UUID,
        @CurrentUser user: User
    ): ResponseEntity<List<CandidateResponse>> {
        val candidates = voteService.getCandidates(groupId, user)
        return ResponseEntity.ok(candidates.map { CandidateResponse.from(it) })
    }

    /**
     * 투표하기
     * POST /api/groups/{groupId}/votes
     */
    @PostMapping
    fun vote(
        @PathVariable groupId: UUID,
        @Valid @RequestBody request: VoteRequest,
        @CurrentUser user: User
    ): ResponseEntity<VoteResponse> {
        val bookSearchResult = BookSearchResult(
            externalId = request.bookExternalId,
            title = request.bookTitle,
            author = request.bookAuthor,
            isbn = request.bookIsbn,
            thumbnailUrl = request.bookThumbnailUrl,
            source = BookSource.valueOf(request.bookSource)
        )

        val vote = voteService.vote(groupId, bookSearchResult, user)

        return ResponseEntity.ok(VoteResponse(
            id = vote.id.toString(),
            groupId = vote.group.id.toString(),
            bookId = vote.book.id.toString(),
            userId = vote.user.id.toString(),
            createdAt = vote.createdAt.toString()
        ))
    }

    /**
     * 투표 취소
     * DELETE /api/groups/{groupId}/votes/{bookId}
     */
    @DeleteMapping("/{bookId}")
    fun unvote(
        @PathVariable groupId: UUID,
        @PathVariable bookId: UUID,
        @CurrentUser user: User
    ): ResponseEntity<Void> {
        voteService.unvote(groupId, bookId, user)
        return ResponseEntity.noContent().build()
    }

    /**
     * 투표 토글 (편의 API)
     * POST /api/groups/{groupId}/votes/toggle
     */
    @PostMapping("/toggle")
    fun toggleVote(
        @PathVariable groupId: UUID,
        @Valid @RequestBody request: VoteRequest,
        @CurrentUser user: User
    ): ResponseEntity<ToggleVoteResponse> {
        val bookSearchResult = BookSearchResult(
            externalId = request.bookExternalId,
            title = request.bookTitle,
            author = request.bookAuthor,
            isbn = request.bookIsbn,
            thumbnailUrl = request.bookThumbnailUrl,
            source = BookSource.valueOf(request.bookSource)
        )

        val voted = voteService.toggleVote(groupId, bookSearchResult, user)

        return ResponseEntity.ok(ToggleVoteResponse(voted = voted))
    }
}

// DTO 클래스들

data class VoteRequest(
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
    val bookSource: String
)

data class VoteResponse(
    val id: String,
    val groupId: String,
    val bookId: String,
    val userId: String,
    val createdAt: String
)

data class ToggleVoteResponse(
    val voted: Boolean  // true: 투표됨, false: 취소됨
)

data class CandidateResponse(
    val book: BookInfo,
    val voteCount: Int,
    val hasUserVoted: Boolean
) {
    companion object {
        fun from(candidate: VoteCandidate) = CandidateResponse(
            book = BookInfo(
                id = candidate.book.id.toString(),
                title = candidate.book.title,
                author = candidate.book.author,
                isbn = candidate.book.isbn,
                thumbnailUrl = candidate.book.thumbnailUrl,
                source = candidate.book.source.name
            ),
            voteCount = candidate.voteCount,
            hasUserVoted = candidate.hasUserVoted
        )
    }
}

data class BookInfo(
    val id: String,
    val title: String,
    val author: String,
    val isbn: String,
    val thumbnailUrl: String?,
    val source: String
)
```

---

## 5. API 테스트

```bash
TOKEN="your-jwt-token"
GROUP_ID="group-uuid"

# 투표 후보 목록 조회
curl "http://localhost:8080/api/groups/$GROUP_ID/votes/candidates" \
  -H "Authorization: Bearer $TOKEN"

# 응답
[
  {
    "book": {
      "id": "...",
      "title": "클린 코드",
      "author": "로버트 마틴",
      ...
    },
    "voteCount": 3,
    "hasUserVoted": true
  }
]

# 투표하기
curl -X POST "http://localhost:8080/api/groups/$GROUP_ID/votes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "bookExternalId": "abc123",
    "bookTitle": "클린 코드",
    "bookAuthor": "로버트 마틴",
    "bookIsbn": "9788966260959",
    "bookSource": "GOOGLE"
  }'

# 투표 취소
curl -X DELETE "http://localhost:8080/api/groups/$GROUP_ID/votes/$BOOK_ID" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 확인 사항

- [ ] 투표 후보 목록 조회 (투표 수 포함)
- [ ] 투표하기 기능
- [ ] 투표 취소 기능
- [ ] 중복 투표 방지
- [ ] 본인 투표 여부 표시

## 다음 스텝

[Step 08: Post 게시판 구현](./step-08-post.md)
