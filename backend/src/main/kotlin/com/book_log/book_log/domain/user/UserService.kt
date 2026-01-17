package com.book_log.book_log.domain.user

import com.book_log.book_log.common.EmailAlreadyExistsException
import com.book_log.book_log.common.UserNotFoundException
import com.book_log.book_log.domain.user.dto.UserCreateCommand
import com.book_log.book_log.domain.user.dto.UserCreateResult
import com.book_log.book_log.domain.user.dto.UserView
import com.book_log.book_log.domain.user.repository.UserCommandRepository
import com.book_log.book_log.domain.user.repository.UserQueryRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class UserService(
    private val commandRepository: UserCommandRepository,
    private val queryRepository: UserQueryRepository
) {

    // 사용자 생성
    @Transactional
    fun createUser(command: UserCreateCommand): UserCreateResult {
        // 1. 이메일 중복 체크
        if(queryRepository.existsByEmailAndDeletedAtIsNull(command.email)) {
            throw EmailAlreadyExistsException("${command.email}은 이미 사용 중입니다.")
        }

        // 2. Entity 생성
        val user = User.create(command)

        // 3. 저장
        val savedUser = commandRepository.save(user)

        // 4. Result로 변환하여 반환
        return UserCreateResult.from(savedUser)
    }

    // ID로 사용자 조회
    @Transactional(readOnly = true)
    fun getUserById(id: String): UserView {
        val user = queryRepository.findByIdAndDeletedAtIsNull(id) ?: throw UserNotFoundException("ID가 ${id}인 사용자를 찾을 수 없습니다.")

        return UserView.from(user)
    }

    // Email로 사용자 조회
    @Transactional(readOnly = true)
    fun getUserByEmail(email: String): UserView {
        val user = queryRepository.findByEmailAndDeletedAtIsNull(email) ?: throw UserNotFoundException("이메일이 ${email}인 사용자를 찾을 수 없습니다.")

        return UserView.from(user)
    }


    // 사용자 삭제 (Soft Delete)
    @Transactional
    fun deleteUser(id: String) {
        // 1. 존재 여부 확인
        if(queryRepository.findByIdAndDeletedAtIsNull(id) == null) {
            throw UserNotFoundException("ID가 ${id}인 사용자를 찾을 수 없습니다.")
        }

        // 2. Soft Delete 실행
        commandRepository.softDelete(id, LocalDateTime.now())
    }
}