package com.niranjan.dto;

import com.niranjan.entity.FineStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FineResponse {

    private Long id;
    private Long issueId;
    private Long studentId;
    private String studentName;
    private String bookTitle;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private BigDecimal fineAmount;
    private FineStatus fineStatus;
    private LocalDate paymentDate;
}