package com.niranjan.service.impl;

import com.niranjan.dto.IssueRequest;
import com.niranjan.dto.IssueResponse;
import com.niranjan.entity.BookEntity;
import com.niranjan.entity.BookIssueEntity;
import com.niranjan.entity.IssueStatus;
import com.niranjan.entity.StudentEntity;
import com.niranjan.exception.ResourceNotFoundException;
import com.niranjan.exception.ValidationException;
import com.niranjan.repository.BookIssueRepository;
import com.niranjan.repository.BookRepository;
import com.niranjan.repository.StudentRepository;
import com.niranjan.service.BookIssueService;
import com.niranjan.service.FineService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class BookIssueServiceImpl implements BookIssueService {

    private final BookIssueRepository bookIssueRepository;
    private final BookRepository bookRepository;
    private final StudentRepository studentRepository;
    private final FineService fineService;

    @Value("${library.max-books-per-student}")
    private int maxBooksPerStudent;

    @Value("${library.loan-period-days}")
    private int loanPeriodDays;

    @Value("${library.max-renewals}")
    private int maxRenewals;

    public BookIssueServiceImpl(BookIssueRepository bookIssueRepository,
                                 BookRepository bookRepository,
                                 StudentRepository studentRepository,
                                 FineService fineService) {
        this.bookIssueRepository = bookIssueRepository;
        this.bookRepository = bookRepository;
        this.studentRepository = studentRepository;
        this.fineService = fineService;
    }

    @Override
    public IssueResponse issueBook(IssueRequest request) {
        StudentEntity student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + request.getStudentId()));

        BookEntity book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Book not found with id: " + request.getBookId()));

        if (book.getAvailableCopies() <= 0) {
            throw new ValidationException("No available copies for book: " + book.getTitle());
        }

        boolean alreadyIssued = bookIssueRepository.existsByStudent_IdAndBook_IdAndIssueStatus(
                student.getId(), book.getId(), IssueStatus.ISSUED);
        if (alreadyIssued) {
            throw new ValidationException("Student already has an active issue for this book");
        }

        long activeCount = bookIssueRepository.countByStudent_IdAndIssueStatus(
                student.getId(), IssueStatus.ISSUED);
        if (activeCount >= maxBooksPerStudent) {
            throw new ValidationException(
                    "Student has reached the maximum limit of " + maxBooksPerStudent + " borrowed books");
        }

        BookIssueEntity issue = new BookIssueEntity();
        issue.setStudent(student);
        issue.setBook(book);
        issue.setIssueDate(LocalDate.now());
        issue.setDueDate(LocalDate.now().plusDays(loanPeriodDays));
        issue.setIssueStatus(IssueStatus.ISSUED);

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        BookIssueEntity saved = bookIssueRepository.save(issue);
        return mapToResponse(saved);
    }

    @Override
    public IssueResponse returnBook(Long issueId) {
        BookIssueEntity issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue record not found with id: " + issueId));

        if (issue.getIssueStatus() == IssueStatus.RETURNED) {
            throw new ValidationException("This book has already been returned");
        }

        issue.setReturnDate(LocalDate.now());
        issue.setIssueStatus(IssueStatus.RETURNED);

        BookEntity book = issue.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        BookIssueEntity updated = bookIssueRepository.save(issue);

        fineService.createFineIfOverdue(updated);

        return mapToResponse(updated);
    }

    @Override
    public IssueResponse renewBook(Long issueId) {
        BookIssueEntity issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue record not found with id: " + issueId));

        if (issue.getIssueStatus() != IssueStatus.ISSUED) {
            throw new ValidationException("Only currently issued books can be renewed");
        }

        if (issue.getRenewCount() >= maxRenewals) {
            throw new ValidationException("Maximum renewal limit of " + maxRenewals + " reached");
        }

        issue.setDueDate(issue.getDueDate().plusDays(loanPeriodDays));
        issue.setRenewCount(issue.getRenewCount() + 1);

        BookIssueEntity updated = bookIssueRepository.save(issue);
        return mapToResponse(updated);
    }

    @Override
    public List<IssueResponse> getBorrowHistory(Long studentId) {
        return bookIssueRepository.findByStudent_Id(studentId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<IssueResponse> getActiveIssues() {
        return bookIssueRepository.findByIssueStatus(IssueStatus.ISSUED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<IssueResponse> getAllIssues() {
        return bookIssueRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private IssueResponse mapToResponse(BookIssueEntity issue) {
        return new IssueResponse(
                issue.getId(),
                issue.getStudent().getId(),
                issue.getStudent().getFirstName() + " " + issue.getStudent().getLastName(),
                issue.getBook().getId(),
                issue.getBook().getTitle(),
                issue.getIssueDate(),
                issue.getDueDate(),
                issue.getReturnDate(),
                issue.getIssueStatus(),
                issue.getRenewCount(),
                issue.getRemarks()
        );
    }
}