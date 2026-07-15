package com.niranjan.service;

import com.niranjan.dto.IssueRequest;
import com.niranjan.dto.IssueResponse;

import java.util.List;

public interface BookIssueService {

    IssueResponse issueBook(IssueRequest request);

    IssueResponse returnBook(Long issueId);

    IssueResponse renewBook(Long issueId);

    List<IssueResponse> getBorrowHistory(Long studentId);

    List<IssueResponse> getActiveIssues();

    List<IssueResponse> getAllIssues();
}