package com.book_log.book_log.domain.user.repository

import com.book_log.book_log.domain.user.User
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface UserQueryRepository: JpaRepository<User, String> {

    // 활성 사용자 조회 (삭제 되지 않은 사용자)
    fun findByIdAndDeletedAtIsNull(id: String): User?

    // 이메일로 활성 사용자 조회
    fun findByEmailAndDeletedAtIsNull(email: String): User?

    // 활성 사용자 중 이메일 중복 확인
    fun existsByEmailAndDeletedAtIsNull(email: String): Boolean
}