package com.book_log.book_log.domain.user.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank

data class UserCreateRequest(
    @field:NotBlank(message = "이메일은 필수입니다.")
    @field:Email(message = "유효한 이메일 형식이 아닙니다.")
    val email: String
) {

    fun toCommand(): UserCreateCommand {
        return UserCreateCommand(email = this.email)
    }
}