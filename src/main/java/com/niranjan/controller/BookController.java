package com.niranjan.controller;

import com.niranjan.dto.BookRequest;
import com.niranjan.dto.BookResponse;
import com.niranjan.response.ApiResponse;
import com.niranjan.service.BookService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookResponse>> createBook(@Valid @RequestBody BookRequest request) {
        BookResponse response = bookService.createBook(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Book created successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BookResponse>> updateBook(
            @PathVariable Long id, @Valid @RequestBody BookRequest request) {
        BookResponse response = bookService.updateBook(id, request);
        return ResponseEntity.ok(ApiResponse.success("Book updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok(ApiResponse.success("Book deleted successfully", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookResponse>> getBookById(@PathVariable Long id) {
        BookResponse response = bookService.getBookById(id);
        return ResponseEntity.ok(ApiResponse.success("Book fetched successfully", response));
    }

    @GetMapping("/isbn/{isbn}")
    public ResponseEntity<ApiResponse<BookResponse>> getBookByIsbn(@PathVariable String isbn) {
        BookResponse response = bookService.getBookByIsbn(isbn);
        return ResponseEntity.ok(ApiResponse.success("Book fetched successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<BookResponse>>> getAllBooks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        Page<BookResponse> response = bookService.getAllBooks(pageable);
        return ResponseEntity.ok(ApiResponse.success("Books fetched successfully", response));
    }

    @GetMapping("/search/title")
    public ResponseEntity<ApiResponse<Page<BookResponse>>> searchByTitle(
            @RequestParam String title,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<BookResponse> response = bookService.searchByTitle(title, pageable);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", response));
    }

    @GetMapping("/search/author")
    public ResponseEntity<ApiResponse<Page<BookResponse>>> searchByAuthor(
            @RequestParam String author,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<BookResponse> response = bookService.searchByAuthor(author, pageable);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", response));
    }

    @GetMapping("/search/category")
    public ResponseEntity<ApiResponse<Page<BookResponse>>> searchByCategory(
            @RequestParam String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<BookResponse> response = bookService.searchByCategory(category, pageable);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", response));
    }

    @GetMapping("/search/publisher")
    public ResponseEntity<ApiResponse<Page<BookResponse>>> searchByPublisher(
            @RequestParam String publisher,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<BookResponse> response = bookService.searchByPublisher(publisher, pageable);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", response));
    }

    @GetMapping("/available")
    public ResponseEntity<ApiResponse<Page<BookResponse>>> getAvailableBooks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<BookResponse> response = bookService.getAvailableBooks(pageable);
        return ResponseEntity.ok(ApiResponse.success("Available books fetched successfully", response));
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        return PageRequest.of(page, size, sort);
    }
}