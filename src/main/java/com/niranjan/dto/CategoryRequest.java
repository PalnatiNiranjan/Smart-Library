package com.niranjan.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryRequest {

    @NotBlank(message = "Category name cannot be blank")
    private String categoryName;

    @Size(max = 500)
    private String description;
}