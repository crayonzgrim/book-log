# Step 05: Book 검색 API 연동

> 이 스텝에서는 외부 API(Google Books, 교보문고)를 연동하여 책 검색 기능을 구현합니다.

## 학습 목표

- [ ] 외부 API 호출 방법 (RestTemplate, WebClient)
- [ ] 비동기 처리 개념
- [ ] 캐싱 전략 이해
- [ ] Book Entity 및 검색 API 구현

---

## 1. 외부 API 호출 개념

### 1.1 프론트엔드와 비교

```
Frontend                           Backend
─────────────────────────────────────────────────────
fetch('/api/books')          →    RestTemplate/WebClient
axios.get(url)               →    외부 HTTP 클라이언트
response.json()              →    JSON 파싱
```

### 1.2 RestTemplate vs WebClient

| RestTemplate | WebClient |
|-------------|-----------|
| 동기 (Blocking) | 비동기 (Non-blocking) |
| 간단한 사용법 | 함수형 API |
| 전통적인 방식 | 리액티브 지원 |
| Spring 5 이전 표준 | 권장되는 새 표준 |

MVP에서는 간단한 RestTemplate 사용, 추후 WebClient로 전환 가능

---

## 2. Book Entity 구현

### 2.1 Book Entity

```kotlin
// src/main/kotlin/com/booklog/domain/book/Book.kt

package com.booklog.domain.book

import jakarta.persistence.*
import java.time.LocalDateTime
import java.util.UUID

/**
 * 책 소스 구분
 */
enum class BookSource {
    KYOBO,   // 교보문고
    GOOGLE   // Google Books
}

/**
 * 책 엔티티
 *
 * 외부 API로 검색한 책 정보를 저장합니다.
 * 한 번 검색된 책은 DB에 캐싱하여 재사용합니다.
 */
@Entity
@Table(
    name = "books",
    indexes = [
        Index(name = "idx_books_isbn", columnList = "isbn")
    ]
)
class Book(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    val id: UUID? = null,

    @Column(nullable = false)
    val title: String,

    @Column(nullable = false)
    val author: String,

    /**
     * ISBN: 국제 표준 도서 번호
     * 책을 고유하게 식별하는 코드
     */
    @Column(unique = true, nullable = false)
    val isbn: String,

    @Column(length = 500)
    val thumbnailUrl: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val source: BookSource,

    /**
     * 외부 API에서 받은 원본 ID
     * 교보문고 상품 코드, Google Books ID 등
     */
    val externalId: String? = null,

    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Book) return false
        return id == other.id
    }

    override fun hashCode(): Int = id?.hashCode() ?: 0
}
```

### 2.2 BookRepository

```kotlin
// src/main/kotlin/com/booklog/domain/book/BookRepository.kt

package com.booklog.domain.book

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

interface BookRepository : JpaRepository<Book, UUID> {

    /**
     * ISBN으로 책 조회
     */
    fun findByIsbn(isbn: String): Book?

    /**
     * 외부 ID로 책 조회
     */
    fun findByExternalIdAndSource(externalId: String, source: BookSource): Book?

    /**
     * 제목이나 저자로 검색 (DB 내 캐시된 책)
     */
    @Query("""
        SELECT b FROM Book b
        WHERE LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(b.author) LIKE LOWER(CONCAT('%', :keyword, '%'))
    """)
    fun searchByKeyword(keyword: String): List<Book>
}
```

---

## 3. 외부 API 클라이언트 구현

### 3.1 RestTemplate 설정

```kotlin
// src/main/kotlin/com/booklog/config/RestTemplateConfig.kt

package com.booklog.config

import org.springframework.boot.web.client.RestTemplateBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.client.RestTemplate
import java.time.Duration

@Configuration
class RestTemplateConfig {

    /**
     * RestTemplate Bean 설정
     *
     * 타임아웃 설정으로 외부 API 응답 지연 대응
     */
    @Bean
    fun restTemplate(builder: RestTemplateBuilder): RestTemplate {
        return builder
            .connectTimeout(Duration.ofSeconds(5))   // 연결 타임아웃
            .readTimeout(Duration.ofSeconds(10))     // 읽기 타임아웃
            .build()
    }
}
```

### 3.2 Google Books API 클라이언트

```kotlin
// src/main/kotlin/com/booklog/domain/book/external/GoogleBooksClient.kt

package com.booklog.domain.book.external

import com.booklog.domain.book.Book
import com.booklog.domain.book.BookSource
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import org.springframework.web.client.RestTemplate
import org.springframework.web.util.UriComponentsBuilder

/**
 * Google Books API 클라이언트
 *
 * API 문서: https://developers.google.com/books/docs/v1/using
 */
@Component
class GoogleBooksClient(
    private val restTemplate: RestTemplate,
    @Value("\${google.books.api-key:}") private val apiKey: String
) {
    private val baseUrl = "https://www.googleapis.com/books/v1/volumes"

    /**
     * 키워드로 책 검색
     */
    fun search(query: String, maxResults: Int = 20): List<BookSearchResult> {
        val uri = UriComponentsBuilder.fromHttpUrl(baseUrl)
            .queryParam("q", query)
            .queryParam("maxResults", maxResults)
            .queryParam("printType", "books")
            .apply {
                if (apiKey.isNotBlank()) {
                    queryParam("key", apiKey)
                }
            }
            .build()
            .toUri()

        return try {
            val response = restTemplate.getForObject(uri, GoogleBooksResponse::class.java)
            response?.items?.mapNotNull { it.toBookSearchResult() } ?: emptyList()
        } catch (e: Exception) {
            // 외부 API 오류 시 빈 결과 반환
            println("Google Books API 오류: ${e.message}")
            emptyList()
        }
    }
}

/**
 * Google Books API 응답 DTO
 */
data class GoogleBooksResponse(
    val items: List<GoogleBookItem>?
)

data class GoogleBookItem(
    val id: String,
    val volumeInfo: VolumeInfo
) {
    fun toBookSearchResult(): BookSearchResult? {
        // ISBN이 없는 책은 제외
        val isbn = volumeInfo.industryIdentifiers
            ?.find { it.type == "ISBN_13" || it.type == "ISBN_10" }
            ?.identifier ?: return null

        return BookSearchResult(
            externalId = id,
            title = volumeInfo.title,
            author = volumeInfo.authors?.joinToString(", ") ?: "저자 미상",
            isbn = isbn,
            thumbnailUrl = volumeInfo.imageLinks?.thumbnail?.replace("http:", "https:"),
            source = BookSource.GOOGLE
        )
    }
}

data class VolumeInfo(
    val title: String,
    val authors: List<String>?,
    val industryIdentifiers: List<IndustryIdentifier>?,
    val imageLinks: ImageLinks?
)

data class IndustryIdentifier(
    val type: String,
    val identifier: String
)

data class ImageLinks(
    val thumbnail: String?
)

/**
 * 책 검색 결과 (외부 API 공통 포맷)
 */
data class BookSearchResult(
    val externalId: String,
    val title: String,
    val author: String,
    val isbn: String,
    val thumbnailUrl: String?,
    val source: BookSource
) {
    /**
     * 검색 결과를 Book Entity로 변환
     */
    fun toBook() = Book(
        title = title,
        author = author,
        isbn = isbn,
        thumbnailUrl = thumbnailUrl,
        source = source,
        externalId = externalId
    )
}
```

---

## 4. BookService 구현

```kotlin
// src/main/kotlin/com/booklog/domain/book/BookService.kt

package com.booklog.domain.book

import com.booklog.common.exception.NotFoundException
import com.booklog.domain.book.external.BookSearchResult
import com.booklog.domain.book.external.GoogleBooksClient
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class BookService(
    private val bookRepository: BookRepository,
    private val googleBooksClient: GoogleBooksClient
) {

    /**
     * 책 검색
     *
     * 1. 외부 API로 검색
     * 2. 이미 저장된 책은 DB 정보 사용
     * 3. 새 책은 검색 결과 그대로 반환
     */
    @Transactional(readOnly = true)
    fun search(query: String): List<BookSearchResult> {
        if (query.isBlank()) {
            return emptyList()
        }

        // 외부 API 검색
        val results = googleBooksClient.search(query)

        // 이미 저장된 책의 ISBN 목록
        val cachedBooks = results.mapNotNull { result ->
            bookRepository.findByIsbn(result.isbn)
        }.associateBy { it.isbn }

        // 캐시된 책은 DB 정보로 대체
        return results.map { result ->
            val cached = cachedBooks[result.isbn]
            if (cached != null) {
                BookSearchResult(
                    externalId = cached.externalId ?: result.externalId,
                    title = cached.title,
                    author = cached.author,
                    isbn = cached.isbn,
                    thumbnailUrl = cached.thumbnailUrl,
                    source = cached.source
                )
            } else {
                result
            }
        }
    }

    /**
     * ID로 책 조회
     */
    @Transactional(readOnly = true)
    fun findById(id: UUID): Book {
        return bookRepository.findById(id)
            .orElseThrow { NotFoundException("책", id.toString()) }
    }

    /**
     * ISBN으로 책 조회 또는 생성
     *
     * 독서 기록 생성 시 사용
     * 책이 DB에 없으면 검색 결과를 저장
     */
    @Transactional
    fun findOrCreateByIsbn(searchResult: BookSearchResult): Book {
        return bookRepository.findByIsbn(searchResult.isbn)
            ?: bookRepository.save(searchResult.toBook())
    }

    /**
     * 외부 ID로 책 조회 또는 생성
     */
    @Transactional
    fun findOrCreateByExternalId(searchResult: BookSearchResult): Book {
        return bookRepository.findByExternalIdAndSource(searchResult.externalId, searchResult.source)
            ?: bookRepository.findByIsbn(searchResult.isbn)
            ?: bookRepository.save(searchResult.toBook())
    }
}
```

---

## 5. BookController 구현

```kotlin
// src/main/kotlin/com/booklog/api/book/BookController.kt

package com.booklog.api.book

import com.booklog.domain.book.BookService
import com.booklog.domain.book.BookSource
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@RequestMapping("/api/books")
class BookController(
    private val bookService: BookService
) {

    /**
     * 책 검색
     * GET /api/books/search?q=검색어
     *
     * 인증 없이 접근 가능 (SecurityConfig에서 permitAll)
     */
    @GetMapping("/search")
    fun search(
        @RequestParam q: String
    ): ResponseEntity<List<BookSearchResponse>> {
        val results = bookService.search(q)
        return ResponseEntity.ok(results.map { BookSearchResponse.from(it) })
    }

    /**
     * 책 상세 조회
     * GET /api/books/{id}
     */
    @GetMapping("/{id}")
    fun getBook(
        @PathVariable id: UUID
    ): ResponseEntity<BookResponse> {
        val book = bookService.findById(id)
        return ResponseEntity.ok(BookResponse.from(book))
    }
}

// DTO 클래스들

data class BookSearchResponse(
    val externalId: String,
    val title: String,
    val author: String,
    val isbn: String,
    val thumbnailUrl: String?,
    val source: String
) {
    companion object {
        fun from(result: com.booklog.domain.book.external.BookSearchResult) = BookSearchResponse(
            externalId = result.externalId,
            title = result.title,
            author = result.author,
            isbn = result.isbn,
            thumbnailUrl = result.thumbnailUrl,
            source = result.source.name
        )
    }
}

data class BookResponse(
    val id: String,
    val title: String,
    val author: String,
    val isbn: String,
    val thumbnailUrl: String?,
    val source: String
) {
    companion object {
        fun from(book: com.booklog.domain.book.Book) = BookResponse(
            id = book.id.toString(),
            title = book.title,
            author = book.author,
            isbn = book.isbn,
            thumbnailUrl = book.thumbnailUrl,
            source = book.source.name
        )
    }
}
```

---

## 6. API 테스트

```bash
# 책 검색 (인증 불필요)
curl "http://localhost:8080/api/books/search?q=클린코드"

# 응답
[
  {
    "externalId": "abc123",
    "title": "클린 코드",
    "author": "로버트 마틴",
    "isbn": "9788966260959",
    "thumbnailUrl": "https://...",
    "source": "GOOGLE"
  },
  ...
]
```

---

## 7. 향후 개선 사항

### 7.1 교보문고 API 연동

```kotlin
// 교보문고 API 클라이언트 (유사한 구조)
@Component
class KyoboBookClient(
    private val restTemplate: RestTemplate
) {
    fun search(query: String): List<BookSearchResult> {
        // 교보문고 API 호출 구현
    }
}
```

### 7.2 캐싱 추가

```kotlin
// Spring Cache 사용
@Cacheable(value = ["books"], key = "#query")
fun search(query: String): List<BookSearchResult> {
    // ...
}
```

---

## 확인 사항

- [ ] Google Books API 검색 동작 확인
- [ ] 검색 결과 JSON 응답 확인
- [ ] DB에 책 저장 및 캐싱 동작 확인
- [ ] 타임아웃 시 에러 처리 확인

## 다음 스텝

[Step 06: ReadingLog 구현](./step-06-reading-log.md)
