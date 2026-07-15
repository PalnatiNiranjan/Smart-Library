package com.niranjan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthorRequest {

    @NotBlank(message = "Author name cannot be blank")
    private String authorName;

    private String biography;

    private String nationality;
}