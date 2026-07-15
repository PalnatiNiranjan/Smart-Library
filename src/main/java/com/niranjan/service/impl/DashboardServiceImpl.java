package com.niranjan.service.impl;

import com.niranjan.dto.DashboardResponse;
import com.niranjan.entity.IssueStatus;
import com.niranjan.repository.*;
import com.niranjan.service.DashboardService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final BookRepository bookRepository;
    private final StudentRepository studentRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final BookIssueRepository bookIssueRepository;
    private final FineRepository fineRepository;

    public DashboardServiceImpl(BookRepository bookRepository,
                                 StudentRepository studentRepository,
                                 CategoryRepository categoryRepository,
                                 AuthorRepository authorRepository,
                                 BookIssueRepository bookIssueRepository,
                                 FineRepository fineRepository) {
        this.bookRepository = bookRepository;
        this.studentRepository = studentRepository;
        this.categoryRepository = categoryRepository;
        this.authorRepository = authorRepository;
        this.bookIssueRepository = bookIssueRepository;
        this.fineRepository = fineRepository;
    }

    @Override
    public DashboardResponse getDashboardStats() {
        long totalBooks = bookRepository.count();
        long totalAvailableBooks = bookRepository.sumAvailableCopies();
        long totalIssuedBooks = bookIssueRepository.countByIssueStatus(IssueStatus.ISSUED);
        long totalStudents = studentRepository.count();
        long totalCategories = categoryRepository.count();
        long totalAuthors = authorRepository.count();
        BigDecimal totalFineCollected = fineRepository.sumPaidFines();
        long overdueBooks = bookIssueRepository.countByIssueStatusAndDueDateBefore(
                IssueStatus.ISSUED, LocalDate.now());

        return new DashboardResponse(
                totalBooks,
                totalAvailableBooks,
                totalIssuedBooks,
                totalStudents,
                totalCategories,
                totalAuthors,
                totalFineCollected,
                overdueBooks
        );
    }
}