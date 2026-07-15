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
public class AuthorResponse {

    private Long id;
    private String authorName;
    private String biography;
    private String nationality;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}