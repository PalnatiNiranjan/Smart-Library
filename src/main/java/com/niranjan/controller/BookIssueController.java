package com.niranjan.controller;

import com.niranjan.dto.IssueRequest;
import com.niranjan.dto.IssueResponse;
import com.niranjan.response.ApiResponse;
import com.niranjan.service.BookIssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
public class BookIssueController {

    private final BookIssueService bookIssueService;

    public BookIssueController(BookIssueService bookIssueService) {
        this.bookIssueService = bookIssueService;
    }

    @PostMapping("/issue")
    public ResponseEntity<ApiResponse<IssueResponse>> issueBook(@Valid @RequestBody IssueRequest request) {
        IssueResponse response = bookIssueService.issueBook(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Book issued successfully", response));
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<ApiResponse<IssueResponse>> returnBook(@PathVariable Long id) {
        IssueResponse response = bookIssueService.returnBook(id);
        return ResponseEntity.ok(ApiResponse.success("Book returned successfully", response));
    }

    @PutMapping("/{id}/renew")
    public ResponseEntity<ApiResponse<IssueResponse>> renewBook(@PathVariable Long id) {
        IssueResponse response = bookIssueService.renewBook(id);
        return ResponseEntity.ok(ApiResponse.success("Book renewed successfully", response));
    }

    @GetMapping("/history/{studentId}")
    public ResponseEntity<ApiResponse<List<IssueResponse>>> getBorrowHistory(@PathVariable Long studentId) {
        List<IssueResponse> response = bookIssueService.getBorrowHistory(studentId);
        return ResponseEntity.ok(ApiResponse.success("Borrow history fetched successfully", response));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<IssueResponse>>> getActiveIssues() {
        List<IssueResponse> response = bookIssueService.getActiveIssues();
        return ResponseEntity.ok(ApiResponse.success("Active issues fetched successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<IssueResponse>>> getAllIssues() {
        List<IssueResponse> response = bookIssueService.getAllIssues();
        return ResponseEntity.ok(ApiResponse.success("Issues fetched successfully", response));
    }
}