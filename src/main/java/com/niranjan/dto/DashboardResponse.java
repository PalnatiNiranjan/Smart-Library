package com.niranjan.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private long totalBooks;
    private long totalAvailableBooks;
    private long totalIssuedBooks;
    private long totalStudents;
    private long totalCategories;
    private long totalAuthors;
    private BigDecimal totalFineCollected;
    private long overdueBooks;
}