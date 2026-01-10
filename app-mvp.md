# 독서 경험 기반 모임 앱 – MVP 설계 문서

## 1. 앱 한 줄 정의

이 앱은 **사람들이 책을 어디까지, 왜 읽었는지를 모임 단위로 기록·공유하고  
그 기록을 기반으로 다음에 읽을 책을 합의하는 독서 경험 중심 웹앱**이다.

---

## 2. 앱의 핵심 역할

### 2.1 독서 경험 기록기

- 완독 강요 없음
- 읽는 중 / 중단 / 완독 상태 관리
- 페이지 수 또는 % 단위 진행도
- 한 줄 메모 (중단 이유, 인상 등)

### 2.2 모임 기반 공유

- 개인 공개 피드 없음
- 모든 기록은 **모임(Group)** 단위로만 공유
- 다른 사람이:
  - 무엇을 읽고 있는지
  - 어디서 멈췄는지
  - 왜 추천/비추천했는지
    를 한눈에 확인

### 2.3 다음 책 합의 도구

- 모임 내 책 후보 등록
- 좋아요(1인 1표)
- 최다 득표 책 자동 강조

---

## 3. MVP에서 의도적으로 제외하는 기능

- 공개 SNS 피드
- 별점 시스템
- 자동 독서 기록 연동 (밀리의서재 등)
- 베스트셀러/랭킹 기능
- 댓글 중심 커뮤니티

---

## 4. MVP 핵심 엔티티

### 4.1 User

- id
- email
- createdAt

### 4.2 Group

- id
- name
- inviteCode
- createdBy
- createdAt

### 4.3 Book

- id
- title
- author
- isbn
- thumbnailUrl
- source (KYOBO / GOOGLE)

### 4.4 ReadingLog

- id
- userId
- groupId
- bookId
- status (READING / STOPPED / FINISHED)
- progressValue
- progressType (PAGE / PERCENT)
- memo
- updatedAt

### 4.5 Vote

- id
- groupId
- bookId
- userId
- createdAt

---

## 5. MVP 주요 기능 흐름

1. 사용자 로그인 (Email OTP)
2. 모임 생성 또는 초대 코드로 참여
3. 책 검색 (외부 API)
4. 책 선택 후 독서 경험 기록
5. 모임 내 추천 책 등록
6. 좋아요 투표
7. 대시보드에서 합의 결과 확인

---

## 6. 기술 스택

### Frontend

- Next.js (App Router)
- TypeScript
- PWA (offline-first 일부 적용)
- Tailwind CSS
- API 통신: REST

### Backend

- Kotlin
- Spring Boot
- Spring Security (OTP 기반 인증)
- JPA / Hibernate

### Database

- PostgreSQL

---

## 7. API 설계 개요 (요약)

### Auth

- POST /auth/request-otp
- POST /auth/verify-otp

### Group

- POST /groups
- POST /groups/join
- GET /groups/{id}

### Book

- GET /books/search?q=

### Reading Log

- POST /reading-logs
- PUT /reading-logs/{id}
- GET /groups/{id}/reading-logs

### Vote

- POST /votes
- DELETE /votes/{id}

---

## 8. MVP 성공 기준

- 모임 1개 이상 실사용
- 한 모임당 독서 기록 10개 이상
- 다음 책 합의 기능 실제 사용

---

## 9. 향후 확장 아이디어 (MVP 이후)

- 독서 히트맵 (어디서 많이 멈췄는지)
- 모임 통계 리포트
- Notion / Markdown 내보내기
- 공개 모임 탐색

---

## 10. 이 앱의 정체성 요약

> 이 앱은 독서를 평가하지 않는다.  
> 독서를 **기록하고, 공유하고, 합의**하는 도구다.
