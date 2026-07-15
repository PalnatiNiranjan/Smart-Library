package com.niranjan.service.impl;

import com.niranjan.dto.BookRequest;
import com.niranjan.dto.BookResponse;
import com.niranjan.entity.AuthorEntity;
import com.niranjan.entity.BookEntity;
import com.niranjan.entity.CategoryEntity;
import com.niranjan.exception.DuplicateResourceException;
import com.niranjan.exception.ResourceNotFoundException;
import com.niranjan.repository.AuthorRepository;
import com.niranjan.repository.BookRepository;
import com.niranjan.repository.CategoryRepository;
import com.niranjan.service.BookService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class BookServiceImpl implements BookService {

    private final BookRepository bookRepository;
    private final AuthorRepository authorRepository;
    private final CategoryRepository categoryRepository;

    public BookServiceImpl(BookRepository bookRepository,
                            AuthorRepository authorRepository,
                            CategoryRepository categoryRepository) {
        this.bookRepository = bookRepository;
        this.authorRepository = authorRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public BookResponse createBook(BookRequest request) {
        if (bookRepository.existsByIsbn(request.getIsbn())) {
            throw new DuplicateResourceException("Book already exists with ISBN: " + request.getIsbn());
        }

        AuthorEntity author = authorRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Author not found with id: " + request.getAuthorId()));

        CategoryEntity category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + request.getCategoryId()));

        BookEntity entity = new BookEntity();
        entity.setTitle(request.getTitle());
        entity.setIsbn(request.getIsbn());
        entity.setAuthor(author);
        entity.setCategory(category);
        entity.setPublisher(request.getPublisher());
        entity.setDescription(request.getDescription());
        entity.setLanguage(request.getLanguage());
        entity.setEdition(request.getEdition());
        entity.setPublicationYear(request.getPublicationYear());
        entity.setTotalCopies(request.getTotalCopies());
        entity.setAvailableCopies(request.getTotalCopies()); // all copies available at creation
        entity.setShelfLocation(request.getShelfLocation());
        entity.setImageUrl(request.getImageUrl());

        BookEntity saved = bookRepository.save(entity);
        return mapToResponse(saved);
    }

    @Override
    public BookResponse updateBook(Long id, BookRequest request) {
        BookEntity entity = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        // if ISBN is being changed, make sure the new one isn't already taken by another book
        if (!entity.getIsbn().equals(request.getIsbn())
                && bookRepository.existsByIsbn(request.getIsbn())) {
            throw new DuplicateResourceException("Book already exists with ISBN: " + request.getIsbn());
        }

        AuthorEntity author = authorRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Author not found with id: " + request.getAuthorId()));

        CategoryEntity category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + request.getCategoryId()));

        // adjust availableCopies proportionally if totalCopies changes
        int copiesDifference = request.getTotalCopies() - entity.getTotalCopies();
        int newAvailableCopies = entity.getAvailableCopies() + copiesDifference;
        if (newAvailableCopies < 0) {
            newAvailableCopies = 0;
        }

        entity.setTitle(request.getTitle());
        entity.setIsbn(request.getIsbn());
        entity.setAuthor(author);
        entity.setCategory(category);
        entity.setPublisher(request.getPublisher());
        entity.setDescription(request.getDescription());
        entity.setLanguage(request.getLanguage());
        entity.setEdition(request.getEdition());
        entity.setPublicationYear(request.getPublicationYear());
        entity.setTotalCopies(request.getTotalCopies());
        entity.setAvailableCopies(newAvailableCopies);
        entity.setShelfLocation(request.getShelfLocation());
        entity.setImageUrl(request.getImageUrl());

        BookEntity updated = bookRepository.save(entity);
        return mapToResponse(updated);
    }

    @Override
    public void deleteBook(Long id) {
        BookEntity entity = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        bookRepository.delete(entity);
    }

    @Override
    public BookResponse getBookById(Long id) {
        BookEntity entity = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        return mapToResponse(entity);
    }

    @Override
    public BookResponse getBookByIsbn(String isbn) {
        BookEntity entity = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ISBN: " + isbn));
        return mapToResponse(entity);
    }

    @Override
    public Page<BookResponse> getAllBooks(Pageable pageable) {
        return bookRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Override
    public Page<BookResponse> searchByTitle(String title, Pageable pageable) {
        return bookRepository.findByTitleContainingIgnoreCase(title, pageable).map(this::mapToResponse);
    }

    @Override
    public Page<BookResponse> searchByAuthor(String authorName, Pageable pageable) {
        return bookRepository.findByAuthor_AuthorNameContainingIgnoreCase(authorName, pageable)
                .map(this::mapToResponse);
    }

    @Override
    public Page<BookResponse> searchByCategory(String categoryName, Pageable pageable) {
        return bookRepository.findByCategory_CategoryNameContainingIgnoreCase(categoryName, pageable)
                .map(this::mapToResponse);
    }

    @Override
    public Page<BookResponse> searchByPublisher(String publisher, Pageable pageable) {
        return bookRepository.findByPublisherContainingIgnoreCase(publisher, pageable).map(this::mapToResponse);
    }

    @Override
    public Page<BookResponse> getAvailableBooks(Pageable pageable) {
        return bookRepository.findByAvailableCopiesGreaterThan(0, pageable).map(this::mapToResponse);
    }

    private BookResponse mapToResponse(BookEntity entity) {
        return new BookResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getIsbn(),
                entity.getAuthor().getId(),
                entity.getAuthor().getAuthorName(),
                entity.getCategory().getId(),
                entity.getCategory().getCategoryName(),
                entity.getPublisher(),
                entity.getDescription(),
                entity.getLanguage(),
                entity.getEdition(),
                entity.getPublicationYear(),
                entity.getTotalCopies(),
                entity.getAvailableCopies(),
                entity.getShelfLocation(),
                entity.getImageUrl(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}