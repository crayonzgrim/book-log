package com.book_log.book_log.api

import com.book_log.book_log.domain.user.UserService
import com.book_log.book_log.domain.user.dto.UserCreateRequest
import com.book_log.book_log.domain.user.dto.UserResponse
import com.book_log.book_log.domain.user.dto.UserView
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/user")
class UserController(
    private val userService: UserService
) {

    // User 생성
    @PostMapping
    fun createUser(
        @Valid
        @RequestBody
        request: UserCreateRequest
    ): ResponseEntity<UserResponse> {
        // 1. Request -> Command 변환
        val command = request.toCommand()

        // 2. Service 호출
        val result = userService.createUser(command)

        // 3. Result -> Response 변환 후 201 Created 반환
        val response = UserResponse.from(result)
        return ResponseEntity.status(HttpStatus.CREATED).body(response)
    }

    // ID로 사용자 조회
    @GetMapping("/{id}")
    fun getUserById(
        @PathVariable
        id: String
    ): ResponseEntity<UserView> {
        val userView = userService.getUserById(id)
        return ResponseEntity.ok(userView)
    }

    // Email로 사용자 조회
    @GetMapping
    fun getUserByEmail(
        @RequestParam
        email: String
    ): ResponseEntity<UserView> {
        val userView = userService.getUserByEmail(email)
        return ResponseEntity.ok(userView)
    }

    // 사용자 삭제(Soft Delete)
    @DeleteMapping("/{id}")
    fun deleteUser(
        @PathVariable
        id: String
    ): ResponseEntity<Void> {
        userService.deleteUser(id)
        return ResponseEntity.noContent().build()
    }
}