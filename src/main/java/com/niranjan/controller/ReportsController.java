package com.niranjan.controller;

import com.niranjan.dto.*;
import com.niranjan.entity.IssueStatus;
import com.niranjan.response.ApiResponse;
import com.niranjan.service.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportsController {

    private final BookService bookService;
    private final StudentService studentService;
    private final BookIssueService bookIssueService;
    private final FineService fineService;

    public ReportsController(BookService bookService,
                              StudentService studentService,
                              BookIssueService bookIssueService,
                              FineService fineService) {
        this.bookService = bookService;
        this.studentService = studentService;
        this.bookIssueService = bookIssueService;
        this.fineService = fineService;
    }

    @GetMapping("/books")
    public ResponseEntity<ApiResponse<?>> booksReport() {
        Pageable pageable = PageRequest.of(0, Integer.MAX_VALUE);
        return ResponseEntity.ok(ApiResponse.success(
                "Books report fetched successfully", bookService.getAllBooks(pageable)));
    }

    @GetMapping("/students")
    public ResponseEntity<ApiResponse<List<StudentResponse>>> studentsReport() {
        return ResponseEntity.ok(ApiResponse.success(
                "Students report fetched successfully", studentService.getAllStudents()));
    }

    @GetMapping("/issued-books")
    public ResponseEntity<ApiResponse<List<IssueResponse>>> issuedBooksReport() {
        return ResponseEntity.ok(ApiResponse.success(
                "Issued books report fetched successfully", bookIssueService.getActiveIssues()));
    }

    @GetMapping("/returned-books")
    public ResponseEntity<ApiResponse<List<IssueResponse>>> returnedBooksReport() {
        List<IssueResponse> allIssues = bookIssueService.getAllIssues();
        List<IssueResponse> returned = allIssues.stream()
                .filter(issue -> issue.getIssueStatus() == IssueStatus.RETURNED)
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Returned books report fetched successfully", returned));
    }

    @GetMapping("/overdue-books")
    public ResponseEntity<ApiResponse<List<IssueResponse>>> overdueBooksReport() {
        List<IssueResponse> allIssues = bookIssueService.getActiveIssues();
        List<IssueResponse> overdue = allIssues.stream()
                .filter(issue -> issue.getDueDate().isBefore(LocalDate.now()))
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Overdue books report fetched successfully", overdue));
    }

    @GetMapping("/fines")
    public ResponseEntity<ApiResponse<List<FineResponse>>> finesReport() {
        return ResponseEntity.ok(ApiResponse.success(
                "Fines report fetched successfully", fineService.getAllFines()));
    }
}