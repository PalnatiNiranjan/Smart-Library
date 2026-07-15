package com.niranjan.service.impl;

import com.niranjan.dto.AuthorRequest;
import com.niranjan.dto.AuthorResponse;
import com.niranjan.entity.AuthorEntity;
import com.niranjan.exception.ResourceNotFoundException;
import com.niranjan.repository.AuthorRepository;
import com.niranjan.service.AuthorService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthorServiceImpl implements AuthorService {

    private final AuthorRepository authorRepository;

    public AuthorServiceImpl(AuthorRepository authorRepository) {
        this.authorRepository = authorRepository;
    }

    @Override
    public AuthorResponse createAuthor(AuthorRequest request) {
        AuthorEntity entity = new AuthorEntity();
        entity.setAuthorName(request.getAuthorName());
        entity.setBiography(request.getBiography());
        entity.setNationality(request.getNationality());

        AuthorEntity saved = authorRepository.save(entity);
        return mapToResponse(saved);
    }

    @Override
    public AuthorResponse updateAuthor(Long id, AuthorRequest request) {
        AuthorEntity entity = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));

        entity.setAuthorName(request.getAuthorName());
        entity.setBiography(request.getBiography());
        entity.setNationality(request.getNationality());

        AuthorEntity updated = authorRepository.save(entity);
        return mapToResponse(updated);
    }

    @Override
    public void deleteAuthor(Long id) {
        AuthorEntity entity = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));
        authorRepository.delete(entity);
    }

    @Override
    public AuthorResponse getAuthorById(Long id) {
        AuthorEntity entity = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));
        return mapToResponse(entity);
    }

    @Override
    public List<AuthorResponse> getAllAuthors() {
        return authorRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<AuthorResponse> searchByName(String name) {
        return authorRepository.findByAuthorNameContainingIgnoreCase(name)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private AuthorResponse mapToResponse(AuthorEntity entity) {
        return new AuthorResponse(
                entity.getId(),
                entity.getAuthorName(),
                entity.getBiography(),
                entity.getNationality(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}