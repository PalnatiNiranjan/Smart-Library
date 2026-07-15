package com.niranjan.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IssueRequest {

    @NotNull(message = "Student id is required")
    private Long studentId;

    @NotNull(message = "Book id is required")
    private Long bookId;
}