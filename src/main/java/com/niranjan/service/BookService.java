package com.niranjan.service;

import com.niranjan.dto.BookRequest;
import com.niranjan.dto.BookResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface BookService {

    BookResponse createBook(BookRequest request);

    BookResponse updateBook(Long id, BookRequest request);

    void deleteBook(Long id);

    BookResponse getBookById(Long id);

    BookResponse getBookByIsbn(String isbn);

    Page<BookResponse> getAllBooks(Pageable pageable);

    Page<BookResponse> searchByTitle(String title, Pageable pageable);

    Page<BookResponse> searchByAuthor(String authorName, Pageable pageable);

    Page<BookResponse> searchByCategory(String categoryName, Pageable pageable);

    Page<BookResponse> searchByPublisher(String publisher, Pageable pageable);

    Page<BookResponse> getAvailableBooks(Pageable pageable);
}