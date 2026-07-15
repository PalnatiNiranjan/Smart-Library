package com.niranjan.repository;

import com.niranjan.entity.BookEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface BookRepository extends JpaRepository<BookEntity, Long> {

    Optional<BookEntity> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    Page<BookEntity> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    Page<BookEntity> findByAuthor_AuthorNameContainingIgnoreCase(String authorName, Pageable pageable);

    Page<BookEntity> findByCategory_CategoryNameContainingIgnoreCase(String categoryName, Pageable pageable);

    Page<BookEntity> findByPublisherContainingIgnoreCase(String publisher, Pageable pageable);

    Page<BookEntity> findByAvailableCopiesGreaterThan(Integer copies, Pageable pageable);

    @Query("SELECT COALESCE(SUM(b.availableCopies), 0) FROM BookEntity b")
    Long sumAvailableCopies();
}