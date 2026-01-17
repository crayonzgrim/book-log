-- 테이블이 이미 존재하면 삭제 (개발용)
DROP TABLE IF EXISTS users;

-- users 테이블
-- 사용자 정보 저장
CREATE TABLE users (
    id          VARCHAR(36)     PRIMARY KEY,        -- UUID
    email       VARCHAR(255)    NOT NULL UNIQUE,    -- 이메일(고유)
    created_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    deleted_at  TIMESTAMP       NULL                -- SOFT DELETE
);

-- email은 UNIQUE 제약으로 이미 인덱스 있음 → 생략
-- deleted_at만 인덱스 추가 (Soft Delete 조회 최적화)
CREATE INDEX idx_users_deleted_at ON users(deleted_at);

