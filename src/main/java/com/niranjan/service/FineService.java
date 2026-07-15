package com.niranjan.service;

import com.niranjan.dto.FineResponse;
import com.niranjan.entity.BookIssueEntity;

import java.util.List;

public interface FineService {

    // called internally when a book is returned late - not exposed as a direct create endpoint
    void createFineIfOverdue(BookIssueEntity issue);

    FineResponse payFine(Long fineId);

    FineResponse getFineByIssueId(Long issueId);

    List<FineResponse> getAllFines();

    List<FineResponse> getUnpaidFines();

    List<FineResponse> getFinesByStudent(Long studentId);
}