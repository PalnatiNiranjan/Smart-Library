package com.niranjan.controller;

import com.niranjan.dto.FineResponse;
import com.niranjan.response.ApiResponse;
import com.niranjan.service.FineService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fines")
public class FineController {

    private final FineService fineService;

    public FineController(FineService fineService) {
        this.fineService = fineService;
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<ApiResponse<FineResponse>> payFine(@PathVariable Long id) {
        FineResponse response = fineService.payFine(id);
        return ResponseEntity.ok(ApiResponse.success("Fine marked as paid", response));
    }

    @GetMapping("/issue/{issueId}")
    public ResponseEntity<ApiResponse<FineResponse>> getFineByIssueId(@PathVariable Long issueId) {
        FineResponse response = fineService.getFineByIssueId(issueId);
        return ResponseEntity.ok(ApiResponse.success("Fine fetched successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FineResponse>>> getAllFines() {
        List<FineResponse> response = fineService.getAllFines();
        return ResponseEntity.ok(ApiResponse.success("Fines fetched successfully", response));
    }

    @GetMapping("/unpaid")
    public ResponseEntity<ApiResponse<List<FineResponse>>> getUnpaidFines() {
        List<FineResponse> response = fineService.getUnpaidFines();
        return ResponseEntity.ok(ApiResponse.success("Unpaid fines fetched successfully", response));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<FineResponse>>> getFinesByStudent(@PathVariable Long studentId) {
        List<FineResponse> response = fineService.getFinesByStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student fines fetched successfully", response));
    }
}