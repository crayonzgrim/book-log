package com.book_log.book_log.domain.user.dto

import java.time.LocalDateTime

data class UserCreateResult(
    val id: String,
    val email: String,
    val createdAt: LocalDateTime
) {

    companion object {
        fun from(user: com.book_log.book_log.domain.user.User): UserCreateResult {
            return UserCreateResult(
                id = user.id,
                email = user.email,
                createdAt = user.createdAt
            )
        }
    }
}