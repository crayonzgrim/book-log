# Step 08: Post 게시판 구현

> 이 스텝에서는 그룹 내 게시글/독후감 기능을 구현합니다.

## 학습 목표

- [ ] 긴 텍스트(JSON) 저장
- [ ] 페이지네이션 구현
- [ ] 게시글 CRUD 완성
- [ ] 권한 검증 패턴

---

## 1. Post Entity

```kotlin
// src/main/kotlin/com/booklog/domain/post/Post.kt

package com.booklog.domain.post

import com.booklog.domain.book.Book
import com.booklog.domain.group.Group
import com.booklog.domain.user.User
import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * 게시글 타입
 */
enum class PostType {
    REVIEW,   // 독후감 (책 연결 필수)
    GENERAL   // 일반 게시글
}

/**
 * 게시글 엔티티
 */
@Entity
@Table(
    name = "posts",
    indexes = [
        Index(name = "idx_posts_group", columnList = "group_id"),
        Index(name = "idx_posts_user", columnList = "user_id"),
        Index(name = "idx_posts_created", columnList = "created_at DESC")
    ]
)
class Post(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    val group: Group,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    val user: User,

    /**
     * 연결된 책 (독후감인 경우)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id")
    var book: Book? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var type: PostType,

    @Column(nullable = false)
    var title: String,

    /**
     * 게시글 내용 (JSON 형식)
     *
     * Novel 에디터 등의 리치 텍스트 에디터 출력을 저장
     * @Lob: 대용량 텍스트 저장
     */
    @Lob
    @Column(columnDefinition = "TEXT")
    var content: String,

    val createdAt: LocalDateTime = LocalDateTime.now(),

    var updatedAt: LocalDateTime = LocalDateTime.now()
) {
    fun update(title: String?, content: String?, book: Book?) {
        title?.let { this.title = it }
        content?.let { this.content = it }
        book?.let { this.book = it }
        this.updatedAt = LocalDateTime.now()
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Post) return false
        return id == other.id
    }

    override fun hashCode(): Int = id?.hashCode() ?: 0
}
```

---

## 2. PostRepository

```kotlin
// src/main/kotlin/com/booklog/domain/post/PostRepository.kt

package com.booklog.domain.post

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

interface PostRepository : JpaRepository<Post, UUID> {

    /**
     * 그룹 게시글 목록 (페이지네이션)
     */
    @Query("""
        SELECT p FROM Post p
        JOIN FETCH p.user
        LEFT JOIN FETCH p.book
        WHERE p.group.id = :groupId
        ORDER BY p.createdAt DESC
    """,
    countQuery = "SELECT COUNT(p) FROM Post p WHERE p.group.id = :groupId")
    fun findByGroupId(groupId: UUID, pageable: Pageable): Page<Post>

    /**
     * 내 게시글 목록
     */
    @Query("""
        SELECT p FROM Post p
        JOIN FETCH p.group
        LEFT JOIN FETCH p.book
        WHERE p.user.id = :userId
        ORDER BY p.createdAt DESC
    """)
    fun findByUserIdWithGroupAndBook(userId: UUID): List<Post>

    /**
     * 게시글 상세 (관련 엔티티 함께 로딩)
     */
    @Query("""
        SELECT p FROM Post p
        JOIN FETCH p.user
        JOIN FETCH p.group
        LEFT JOIN FETCH p.book
        WHERE p.id = :id
    """)
    fun findByIdWithDetails(id: UUID): Post?

    /**
     * 특정 책에 대한 독후감 목록
     */
    fun findByGroupIdAndBookIdAndType(
        groupId: UUID,
        bookId: UUID,
        type: PostType
    ): List<Post>
}
```

---

## 3. PostService

```kotlin
// src/main/kotlin/com/booklog/domain/post/PostService.kt

package com.booklog.domain.post

import com.booklog.common.exception.BadRequestException
import com.booklog.common.exception.ForbiddenException
import com.booklog.common.exception.NotFoundException
import com.booklog.domain.book.Book
import com.booklog.domain.book.BookService
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.group.GroupService
import com.booklog.domain.user.User
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class PostService(
    private val postRepository: PostRepository,
    private val groupService: GroupService,
    private val bookService: BookService
) {

    /**
     * 게시글 작성
     */
    @Transactional
    fun createPost(
        user: User,
        groupId: UUID,
        type: PostType,
        title: String,
        content: String,
        bookSearchResult: BookSearchResult?
    ): Post {
        // 그룹 멤버 확인
        val group = groupService.getGroup(groupId, user)
        if (!group.isMember(user)) {
            throw ForbiddenException("모임 멤버만 게시글을 작성할 수 있습니다.")
        }

        // 독후감인 경우 책 필수
        if (type == PostType.REVIEW && bookSearchResult == null) {
            throw BadRequestException("독후감은 책을 선택해야 합니다.")
        }

        // 책 조회 또는 생성
        val book = bookSearchResult?.let {
            bookService.findOrCreateByIsbn(it)
        }

        val post = Post(
            group = group,
            user = user,
            book = book,
            type = type,
            title = title.trim(),
            content = content
        )

        return postRepository.save(post)
    }

    /**
     * 게시글 수정
     */
    @Transactional
    fun updatePost(
        postId: UUID,
        user: User,
        title: String?,
        content: String?,
        bookSearchResult: BookSearchResult?
    ): Post {
        val post = findById(postId)

        // 본인만 수정 가능
        if (post.user.id != user.id) {
            throw ForbiddenException("본인의 게시글만 수정할 수 있습니다.")
        }

        val book = bookSearchResult?.let {
            bookService.findOrCreateByIsbn(it)
        }

        post.update(title, content, book)
        return postRepository.save(post)
    }

    /**
     * 게시글 삭제
     */
    @Transactional
    fun deletePost(postId: UUID, user: User) {
        val post = findById(postId)

        // 본인만 삭제 가능
        if (post.user.id != user.id) {
            throw ForbiddenException("본인의 게시글만 삭제할 수 있습니다.")
        }

        postRepository.delete(post)
    }

    /**
     * 게시글 상세 조회
     */
    @Transactional(readOnly = true)
    fun getPost(postId: UUID, user: User): Post {
        val post = postRepository.findByIdWithDetails(postId)
            ?: throw NotFoundException("게시글", postId.toString())

        // 그룹 멤버만 조회 가능
        if (!post.group.isMember(user)) {
            throw ForbiddenException("모임 멤버만 게시글을 볼 수 있습니다.")
        }

        return post
    }

    /**
     * 그룹 게시글 목록 (페이지네이션)
     */
    @Transactional(readOnly = true)
    fun getGroupPosts(
        groupId: UUID,
        user: User,
        page: Int,
        size: Int
    ): Page<Post> {
        // 그룹 멤버 확인
        groupService.getGroup(groupId, user)

        val pageable = PageRequest.of(page, size)
        return postRepository.findByGroupId(groupId, pageable)
    }

    /**
     * 내 게시글 목록
     */
    @Transactional(readOnly = true)
    fun getMyPosts(user: User): List<Post> {
        return postRepository.findByUserIdWithGroupAndBook(user.id!!)
    }

    /**
     * 게시글 조회
     */
    @Transactional(readOnly = true)
    fun findById(id: UUID): Post {
        return postRepository.findById(id)
            .orElseThrow { NotFoundException("게시글", id.toString()) }
    }
}
```

---

## 4. PostController

```kotlin
// src/main/kotlin/com/booklog/api/post/PostController.kt

package com.booklog.api.post

import com.booklog.common.security.CurrentUser
import com.booklog.domain.book.BookSource
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.post.Post
import com.booklog.domain.post.PostService
import com.booklog.domain.post.PostType
import com.booklog.domain.user.User
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/posts")
class PostController(
    private val postService: PostService
) {

    /**
     * 게시글 작성
     * POST /api/posts
     */
    @PostMapping
    fun createPost(
        @Valid @RequestBody request: CreatePostRequest,
        @CurrentUser user: User
    ): ResponseEntity<PostResponse> {
        val bookSearchResult = request.toBookSearchResult()

        val post = postService.createPost(
            user = user,
            groupId = UUID.fromString(request.groupId),
            type = PostType.valueOf(request.type),
            title = request.title,
            content = request.content,
            bookSearchResult = bookSearchResult
        )

        return ResponseEntity.ok(PostResponse.from(post))
    }

    /**
     * 게시글 수정
     * PUT /api/posts/{id}
     */
    @PutMapping("/{id}")
    fun updatePost(
        @PathVariable id: UUID,
        @Valid @RequestBody request: UpdatePostRequest,
        @CurrentUser user: User
    ): ResponseEntity<PostResponse> {
        val bookSearchResult = request.toBookSearchResult()

        val post = postService.updatePost(
            postId = id,
            user = user,
            title = request.title,
            content = request.content,
            bookSearchResult = bookSearchResult
        )

        return ResponseEntity.ok(PostResponse.from(post))
    }

    /**
     * 게시글 삭제
     * DELETE /api/posts/{id}
     */
    @DeleteMapping("/{id}")
    fun deletePost(
        @PathVariable id: UUID,
        @CurrentUser user: User
    ): ResponseEntity<Void> {
        postService.deletePost(id, user)
        return ResponseEntity.noContent().build()
    }

    /**
     * 게시글 상세
     * GET /api/posts/{id}
     */
    @GetMapping("/{id}")
    fun getPost(
        @PathVariable id: UUID,
        @CurrentUser user: User
    ): ResponseEntity<PostDetailResponse> {
        val post = postService.getPost(id, user)
        return ResponseEntity.ok(PostDetailResponse.from(post))
    }

    /**
     * 내 게시글 목록
     * GET /api/posts/my
     */
    @GetMapping("/my")
    fun getMyPosts(
        @CurrentUser user: User
    ): ResponseEntity<List<PostResponse>> {
        val posts = postService.getMyPosts(user)
        return ResponseEntity.ok(posts.map { PostResponse.from(it) })
    }
}

/**
 * 그룹 게시글 목록 (GroupController에 추가)
 * GET /api/groups/{id}/posts
 */
// GroupController에 아래 메서드 추가:
// @GetMapping("/{id}/posts")
// fun getGroupPosts(
//     @PathVariable id: UUID,
//     @RequestParam(defaultValue = "0") page: Int,
//     @RequestParam(defaultValue = "20") size: Int,
//     @CurrentUser user: User
// ): ResponseEntity<PageResponse<PostResponse>>

// DTO 클래스들

data class CreatePostRequest(
    @field:NotBlank
    val groupId: String,

    @field:NotBlank
    val type: String,  // REVIEW or GENERAL

    @field:NotBlank
    val title: String,

    @field:NotBlank
    val content: String,  // JSON string

    // 책 정보 (독후감인 경우)
    val bookExternalId: String? = null,
    val bookTitle: String? = null,
    val bookAuthor: String? = null,
    val bookIsbn: String? = null,
    val bookThumbnailUrl: String? = null,
    val bookSource: String? = null
) {
    fun toBookSearchResult(): BookSearchResult? {
        if (bookExternalId == null || bookTitle == null ||
            bookAuthor == null || bookIsbn == null || bookSource == null) {
            return null
        }
        return BookSearchResult(
            externalId = bookExternalId,
            title = bookTitle,
            author = bookAuthor,
            isbn = bookIsbn,
            thumbnailUrl = bookThumbnailUrl,
            source = BookSource.valueOf(bookSource)
        )
    }
}

data class UpdatePostRequest(
    val title: String? = null,
    val content: String? = null,
    val bookExternalId: String? = null,
    val bookTitle: String? = null,
    val bookAuthor: String? = null,
    val bookIsbn: String? = null,
    val bookThumbnailUrl: String? = null,
    val bookSource: String? = null
) {
    fun toBookSearchResult(): BookSearchResult? {
        if (bookExternalId == null || bookTitle == null ||
            bookAuthor == null || bookIsbn == null || bookSource == null) {
            return null
        }
        return BookSearchResult(
            externalId = bookExternalId,
            title = bookTitle,
            author = bookAuthor,
            isbn = bookIsbn,
            thumbnailUrl = bookThumbnailUrl,
            source = BookSource.valueOf(bookSource)
        )
    }
}

data class PostResponse(
    val id: String,
    val groupId: String,
    val userId: String,
    val bookId: String?,
    val type: String,
    val title: String,
    val createdAt: String,
    val updatedAt: String
) {
    companion object {
        fun from(post: Post) = PostResponse(
            id = post.id.toString(),
            groupId = post.group.id.toString(),
            userId = post.user.id.toString(),
            bookId = post.book?.id?.toString(),
            type = post.type.name,
            title = post.title,
            createdAt = post.createdAt.toString(),
            updatedAt = post.updatedAt.toString()
        )
    }
}

data class PostDetailResponse(
    val id: String,
    val groupId: String,
    val type: String,
    val title: String,
    val content: String,
    val createdAt: String,
    val updatedAt: String,
    val user: UserInfo,
    val book: BookInfo?
) {
    companion object {
        fun from(post: Post) = PostDetailResponse(
            id = post.id.toString(),
            groupId = post.group.id.toString(),
            type = post.type.name,
            title = post.title,
            content = post.content,
            createdAt = post.createdAt.toString(),
            updatedAt = post.updatedAt.toString(),
            user = UserInfo(post.user.id.toString(), post.user.email),
            book = post.book?.let {
                BookInfo(it.id.toString(), it.title, it.author, it.thumbnailUrl)
            }
        )
    }
}

data class UserInfo(val id: String, val email: String)
data class BookInfo(
    val id: String,
    val title: String,
    val author: String,
    val thumbnailUrl: String?
)

data class PageResponse<T>(
    val content: List<T>,
    val page: Int,
    val size: Int,
    val totalElements: Long,
    val totalPages: Int,
    val first: Boolean,
    val last: Boolean
)
```

---

## 확인 사항

- [ ] 게시글 작성 (일반/독후감)
- [ ] 게시글 수정/삭제
- [ ] 게시글 상세 조회
- [ ] 그룹 게시글 목록 (페이지네이션)
- [ ] 내 게시글 목록
- [ ] 권한 검증 (멤버만, 본인만)

## 다음 스텝

[Step 09: 프론트엔드 연동](./step-09-integration.md)
