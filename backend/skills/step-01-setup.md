# Step 01: 프로젝트 초기 설정

> 이 스텝에서는 Spring Boot 프로젝트의 기본 설정을 완료하고 첫 번째 API를 만듭니다.

## 학습 목표

- [x] Spring Initializr로 프로젝트 생성
- [x] Gradle 빌드 시스템 이해
- [x] application.yml 설정 방법 학습
- [ ] SQL 스크립트로 테이블 직접 생성
- [ ] 첫 번째 API 엔드포인트 생성

---

## 1. 프로젝트 구조 이해

### 1.1 현재 파일 구조

```
backend/
├── build.gradle.kts          # 의존성 관리 (package.json 역할)
├── settings.gradle.kts       # 프로젝트 설정
├── gradlew / gradlew.bat     # Gradle Wrapper (npx 역할)
├── src/
│   ├── main/
│   │   ├── kotlin/
│   │   │   └── com/book_log/book_log/
│   │   │       └── BookLogApplication.kt  # 앱 진입점
│   │   └── resources/
│   │       ├── application.yml    # 앱 설정
│   │       ├── schema.sql         # 테이블 생성 SQL (직접 작성)
│   │       └── data.sql           # 초기 데이터 SQL (선택)
│   └── test/
```

### 1.2 프론트엔드와 비교

```
package.json                    build.gradle.kts
─────────────────────────────────────────────────
"name": "frontend"         →    group = "com.book-log"
"dependencies": {}         →    dependencies {}
"devDependencies": {}      →    developmentOnly()
"scripts": {}              →    ./gradlew 명령어
npm run dev                →    ./gradlew bootRun
```

---

## 2. 설정 파일 (완료)

### 2.1 application.yml

```yaml
# src/main/resources/application.yml

spring:
  application:
    name: book-log

  # -------------------------------------------
  # 데이터베이스 설정
  # H2: 개발용 인메모리 DB (서버 재시작 시 데이터 초기화)
  # -------------------------------------------
  datasource:
    url: jdbc:h2:mem:booklog;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
    username: sa
    password:

  # -------------------------------------------
  # H2 콘솔 설정 (브라우저에서 DB 확인용)
  # 접속: http://localhost:8080/h2-console
  # -------------------------------------------
  h2:
    console:
      enabled: true
      path: /h2-console

  # -------------------------------------------
  # JPA 설정
  # ddl-auto: none → SQL 파일로 직접 테이블 생성
  # -------------------------------------------
  jpa:
    hibernate:
      ddl-auto: none  # 테이블 자동 생성 안 함
    show-sql: true
    properties:
      hibernate:
        format_sql: true

  # -------------------------------------------
  # SQL 스크립트 초기화
  # schema.sql → 테이블 생성
  # data.sql → 초기 데이터 (선택)
  # -------------------------------------------
  sql:
    init:
      mode: always  # 항상 SQL 스크립트 실행

server:
  port: 8080

logging:
  level:
    com.book_log: DEBUG
    org.hibernate.SQL: DEBUG
```

**핵심 설정 설명:**

| 설정 | 값 | 설명 |
|-----|---|------|
| `ddl-auto` | `none` | Hibernate가 테이블 자동 생성 안 함 |
| `sql.init.mode` | `always` | schema.sql, data.sql 항상 실행 |

---

## 3. SQL 스크립트로 테이블 생성

### 3.1 schema.sql 생성

SQL을 직접 작성해서 테이블을 생성합니다.

**📁 경로: `src/main/resources/schema.sql`**

```sql
-- ===========================================
-- Book-Log 데이터베이스 스키마
-- H2 Database용 SQL
-- ===========================================

-- 테이블이 이미 존재하면 삭제 (개발용)
DROP TABLE IF EXISTS users;

-- -------------------------------------------
-- users 테이블
-- 사용자 정보 저장
-- -------------------------------------------
CREATE TABLE users (
    id          VARCHAR(36)  PRIMARY KEY,           -- UUID
    email       VARCHAR(255) NOT NULL UNIQUE,       -- 이메일 (고유)
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스 생성 (이메일 검색 최적화)
CREATE INDEX idx_users_email ON users(email);
```

**SQL 문법 설명:**

| 구문 | 설명 | 프론트 비유 |
|-----|------|-----------|
| `CREATE TABLE` | 테이블 생성 | TypeScript interface 정의 |
| `VARCHAR(255)` | 가변 길이 문자열 | `string` 타입 |
| `PRIMARY KEY` | 고유 식별자 | 객체의 `id` 필드 |
| `NOT NULL` | 필수 값 | required 필드 |
| `UNIQUE` | 중복 불가 | 유일한 값 |
| `DEFAULT` | 기본값 | 기본 매개변수 |

### 3.2 data.sql 생성 (선택)

테스트용 초기 데이터를 넣고 싶으면 생성합니다.

**📁 경로: `src/main/resources/data.sql`**

```sql
-- ===========================================
-- 초기 테스트 데이터
-- ===========================================

-- 테스트 사용자 추가
INSERT INTO users (id, email) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'test@example.com'),
    ('550e8400-e29b-41d4-a716-446655440002', 'admin@example.com');
```

---

## 4. 첫 번째 API 만들기

### 4.1 HelloController 생성

**📁 경로: `src/main/kotlin/com/book_log/book_log/api/HelloController.kt`**

> 폴더 `api`를 먼저 생성해야 합니다.

```kotlin
package com.book_log.book_log.api

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RestController

/**
 * 첫 번째 REST API 컨트롤러
 *
 * @RestController = @Controller + @ResponseBody
 * - 이 클래스의 모든 메서드 반환값이 JSON으로 자동 변환됨
 *
 * 프론트엔드 비유:
 * - Next.js의 app/api/hello/route.ts와 같은 역할
 */
@RestController
class HelloController {

    /**
     * GET /api/hello 요청 처리
     *
     * @GetMapping: HTTP GET 메서드 매핑
     * - Next.js의 export async function GET() 과 동일
     */
    @GetMapping("/api/hello")
    fun hello(): Map<String, String> {
        // Map을 반환하면 자동으로 JSON 객체로 변환됨
        // { "message": "Hello from Spring Boot!" }
        return mapOf("message" to "Hello from Spring Boot!")
    }

    /**
     * GET /api/hello/{name} 요청 처리
     *
     * @PathVariable: URL 경로의 변수를 파라미터로 받음
     * - Next.js의 [name]/route.ts와 유사
     */
    @GetMapping("/api/hello/{name}")
    fun helloName(@PathVariable name: String): Map<String, String> {
        return mapOf("message" to "Hello, $name!")
    }
}
```

**어노테이션 설명:**

| 어노테이션 | 설명 | Next.js 비유 |
|-----------|------|-------------|
| `@RestController` | REST API 컨트롤러 | route.ts 파일 |
| `@GetMapping("/path")` | GET 요청 처리 | `export function GET()` |
| `@PathVariable` | URL 경로 변수 | `params.name` |

---

## 5. 실행 및 테스트

### 5.1 서버 실행

```bash
./gradlew bootRun
```

정상 실행 시 로그:
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/

Started BookLogApplication in X.XX seconds
```

### 5.2 API 테스트

```bash
# Hello World
curl http://localhost:8080/api/hello
# {"message":"Hello from Spring Boot!"}

# Path Variable 테스트
curl http://localhost:8080/api/hello/World
# {"message":"Hello, World!"}
```

### 5.3 H2 콘솔 접속

1. 브라우저에서 http://localhost:8080/h2-console 접속
2. 연결 정보 입력:
   - JDBC URL: `jdbc:h2:mem:booklog`
   - User Name: `sa`
   - Password: (비워두기)
3. Connect 클릭
4. `SELECT * FROM users;` 실행해서 데이터 확인

---

## 확인 사항

- [ ] `./gradlew build` 성공
- [ ] `schema.sql` 생성 완료
- [ ] `HelloController.kt` 생성 완료
- [ ] `./gradlew bootRun`으로 서버 실행
- [ ] `curl http://localhost:8080/api/hello` 응답 확인
- [ ] H2 콘솔에서 users 테이블 확인

## 다음 스텝

[Step 02: User Entity 및 Repository 구현](./step-02-user.md)
