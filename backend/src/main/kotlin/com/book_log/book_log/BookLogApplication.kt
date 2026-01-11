package com.book_log.book_log

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class BookLogApplication

fun main(args: Array<String>) {
	runApplication<BookLogApplication>(*args)
}
