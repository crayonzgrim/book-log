package com.book_log.book_log.common

import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException

class UserNotFoundException(
    message: String = "사용자를 찾을 수 없습니다."
): ResponseStatusException(HttpStatus.NOT_FOUND, message)

class EmailAlreadyExistsException(
    message: String = "이미 사용 중인 이메일입니다."
): ResponseStatusException(HttpStatus.CONFLICT, message)

class InvalidRequestException(
    message: String = "잘못된 요청입니다."
): ResponseStatusException(HttpStatus.BAD_REQUEST, message)