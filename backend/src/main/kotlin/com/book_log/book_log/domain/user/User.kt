package com.book_log.book_log.domain.user

import com.book_log.book_log.domain.user.dto.UserCreateCommand
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.LocalDateTime
import java.util.UUID

@Entity
@Table(name = "users")
class User(
    @Id
    val id: String,

    @Column(unique = true, nullable = false)
    val email: String,

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "deleted_at")
    val deletedAt: LocalDateTime? = null
) {

    companion object {
        fun create(command: UserCreateCommand): User {
            require(command.email.isNotBlank()) { "이메일은 필수입니다" }
            require(isValidEmail(command.email)) { "유효한 이메일 형식이 아닙니다" }

            return User(
                id = UUID.randomUUID().toString(),
                email = command.email
            )
        }

        private fun isValidEmail(email: String): Boolean {
            val emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$".toRegex()
            return email.matches(emailRegex)
        }
    }

    /** Soft Delete */
    fun softDelete(): User {
        return User(
            id = this.id,
            email = this.email,
            createdAt = this.createdAt,
            deletedAt = LocalDateTime.now()
        )
    }

    /** 삭제 여부 확인 */
    fun isDeleted(): Boolean = deletedAt != null

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is User) return false
        return id == other.id
    }

    override fun hashCode(): Int = id.hashCode()
}