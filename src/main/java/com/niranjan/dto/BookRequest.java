package com.niranjan.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookRequest {

    @NotBlank(message = "Title cannot be blank")
    private String title;

    @NotBlank(message = "ISBN cannot be blank")
    private String isbn;

    @NotNull(message = "Author id is required")
    private Long authorId;

    @NotNull(message = "Category id is required")
    private Long categoryId;

    private String publisher;

    private String description;

    private String language;

    private String edition;

    private Integer publicationYear;

    @NotNull(message = "Total copies is required")
    @Min(value = 0, message = "Total copies cannot be negative")
    private Integer totalCopies;

    private String shelfLocation;

    private String imageUrl;
}