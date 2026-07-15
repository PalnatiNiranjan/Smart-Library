package com.niranjan.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {

    private Long id;
    private String title;
    private String isbn;

    private Long authorId;
    private String authorName;

    private Long categoryId;
    private String categoryName;

    private String publisher;
    private String description;
    private String language;
    private String edition;
    private Integer publicationYear;
    private Integer totalCopies;
    private Integer availableCopies;
    private String shelfLocation;
    private String imageUrl;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}