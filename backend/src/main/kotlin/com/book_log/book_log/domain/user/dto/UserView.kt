package com.book_log.book_log.domain.user.dto

import com.book_log.book_log.domain.user.User
import java.time.format.DateTimeFormatter

data class UserView(
    val id: String,
    val email: String,
    val createdAt: String
) {

    companion object {
        private val formatter = DateTimeFormatter.ISO_LOCAL_DATE_TIME

        fun from(user: User): UserView {
            return UserView (
                id = user.id,
                email = user.email,
                createdAt = user.createdAt.format(formatter)
            )
        }
    }
}