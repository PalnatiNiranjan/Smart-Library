package com.niranjan.service.impl;

import com.niranjan.dto.StudentRequest;
import com.niranjan.dto.StudentResponse;
import com.niranjan.entity.StudentEntity;
import com.niranjan.exception.DuplicateResourceException;
import com.niranjan.exception.ResourceNotFoundException;
import com.niranjan.repository.StudentRepository;
import com.niranjan.service.StudentService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentServiceImpl(StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public StudentResponse registerStudent(StudentRequest request) {
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered: " + request.getEmail());
        }
        if (studentRepository.existsByStudentId(request.getStudentId())) {
            throw new DuplicateResourceException("Student ID already exists: " + request.getStudentId());
        }

        StudentEntity entity = new StudentEntity();
        entity.setStudentId(request.getStudentId());
        entity.setFirstName(request.getFirstName());
        entity.setLastName(request.getLastName());
        entity.setEmail(request.getEmail());
        entity.setPhone(request.getPhone());
        entity.setDepartment(request.getDepartment());
        entity.setYear(request.getYear());
        entity.setAddress(request.getAddress());
        entity.setPassword(passwordEncoder.encode(request.getPassword()));

        StudentEntity saved = studentRepository.save(entity);
        return mapToResponse(saved);
    }

    @Override
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        StudentEntity entity = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));

        if (!entity.getEmail().equals(request.getEmail())
                && studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered: " + request.getEmail());
        }
        if (!entity.getStudentId().equals(request.getStudentId())
                && studentRepository.existsByStudentId(request.getStudentId())) {
            throw new DuplicateResourceException("Student ID already exists: " + request.getStudentId());
        }

        entity.setStudentId(request.getStudentId());
        entity.setFirstName(request.getFirstName());
        entity.setLastName(request.getLastName());
        entity.setEmail(request.getEmail());
        entity.setPhone(request.getPhone());
        entity.setDepartment(request.getDepartment());
        entity.setYear(request.getYear());
        entity.setAddress(request.getAddress());

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            entity.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        StudentEntity updated = studentRepository.save(entity);
        return mapToResponse(updated);
    }

    @Override
    public void deleteStudent(Long id) {
        StudentEntity entity = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        studentRepository.delete(entity);
    }

    @Override
    public StudentResponse getStudentById(Long id) {
        StudentEntity entity = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        return mapToResponse(entity);
    }

    @Override
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<StudentResponse> searchStudents(String keyword) {
        return studentRepository
                .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(keyword, keyword)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private StudentResponse mapToResponse(StudentEntity entity) {
        return new StudentResponse(
                entity.getId(),
                entity.getStudentId(),
                entity.getFirstName(),
                entity.getLastName(),
                entity.getEmail(),
                entity.getPhone(),
                entity.getDepartment(),
                entity.getYear(),
                entity.getAddress(),
                entity.getRole(),
                entity.getCreatedAt()
        );
    }
}