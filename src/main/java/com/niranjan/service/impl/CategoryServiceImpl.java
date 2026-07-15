package com.niranjan.service.impl;

import com.niranjan.dto.CategoryRequest;
import com.niranjan.dto.CategoryResponse;
import com.niranjan.entity.CategoryEntity;
import com.niranjan.exception.DuplicateResourceException;
import com.niranjan.exception.ResourceNotFoundException;
import com.niranjan.repository.CategoryRepository;
import com.niranjan.service.CategoryService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public CategoryResponse createCategory(CategoryRequest request) {
        if (categoryRepository.existsByCategoryName(request.getCategoryName())) {
            throw new DuplicateResourceException(
                    "Category already exists with name: " + request.getCategoryName());
        }

        CategoryEntity entity = new CategoryEntity();
        entity.setCategoryName(request.getCategoryName());
        entity.setDescription(request.getDescription());

        CategoryEntity saved = categoryRepository.save(entity);
        return mapToResponse(saved);
    }

    @Override
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        entity.setCategoryName(request.getCategoryName());
        entity.setDescription(request.getDescription());

        CategoryEntity updated = categoryRepository.save(entity);
        return mapToResponse(updated);
    }

    @Override
    public void deleteCategory(Long id) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        categoryRepository.delete(entity);
    }

    @Override
    public CategoryResponse getCategoryById(Long id) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        return mapToResponse(entity);
    }

    @Override
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private CategoryResponse mapToResponse(CategoryEntity entity) {
        return new CategoryResponse(
                entity.getId(),
                entity.getCategoryName(),
                entity.getDescription(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}