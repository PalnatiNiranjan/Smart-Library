package com.niranjan.service;

import com.niranjan.dto.StudentRequest;
import com.niranjan.dto.StudentResponse;

import java.util.List;

public interface StudentService {

    StudentResponse registerStudent(StudentRequest request);

    StudentResponse updateStudent(Long id, StudentRequest request);

    void deleteStudent(Long id);

    StudentResponse getStudentById(Long id);

    List<StudentResponse> getAllStudents();

    List<StudentResponse> searchStudents(String keyword);
}