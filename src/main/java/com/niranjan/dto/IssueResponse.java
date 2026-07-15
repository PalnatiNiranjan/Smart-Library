package com.niranjan.dto;

import com.niranjan.entity.IssueStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IssueResponse {

    private Long id;

    private Long studentId;
    private String studentName;

    private Long bookId;
    private String bookTitle;

    private LocalDate issueDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private IssueStatus issueStatus;
    private Integer renewCount;
    private String remarks;
}