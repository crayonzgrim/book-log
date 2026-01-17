package com.book_log.book_log.domain.user.repository

import com.book_log.book_log.domain.user.User
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository
import java.time.LocalDateTime

@Repository
interface UserCommandRepository: JpaRepository<User, String> {

    @Modifying
    @Query("UPDATE User u SET u.deletedAt = :deletedAt WHERE u.id = :id")
    fun softDelete(id: String, deletedAt: LocalDateTime): Int
}