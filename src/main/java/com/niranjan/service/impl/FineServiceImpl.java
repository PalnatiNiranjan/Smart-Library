package com.niranjan.service.impl;

import com.niranjan.dto.FineResponse;
import com.niranjan.entity.BookIssueEntity;
import com.niranjan.entity.FineEntity;
import com.niranjan.entity.FineStatus;
import com.niranjan.exception.ResourceNotFoundException;
import com.niranjan.exception.ValidationException;
import com.niranjan.repository.FineRepository;
import com.niranjan.service.FineService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class FineServiceImpl implements FineService {

    private final FineRepository fineRepository;

    @Value("${library.fine-per-day}")
    private BigDecimal finePerDay;

    public FineServiceImpl(FineRepository fineRepository) {
        this.fineRepository = fineRepository;
    }

    @Override
    public void createFineIfOverdue(BookIssueEntity issue) {
        LocalDate dueDate = issue.getDueDate();
        LocalDate returnDate = issue.getReturnDate();

        // no fine if returned on or before the due date
        if (!returnDate.isAfter(dueDate)) {
            return;
        }

        long daysLate = ChronoUnit.DAYS.between(dueDate, returnDate);
        BigDecimal amount = finePerDay.multiply(BigDecimal.valueOf(daysLate));

        FineEntity fine = new FineEntity();
        fine.setIssue(issue);
        fine.setFineAmount(amount);
        fine.setFineStatus(FineStatus.UNPAID);

        fineRepository.save(fine);
    }

    @Override
    public FineResponse payFine(Long fineId) {
        FineEntity fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with id: " + fineId));

        if (fine.getFineStatus() == FineStatus.PAID) {
            throw new ValidationException("This fine has already been paid");
        }

        fine.setFineStatus(FineStatus.PAID);
        fine.setPaymentDate(LocalDate.now());

        FineEntity updated = fineRepository.save(fine);
        return mapToResponse(updated);
    }

    @Override
    public FineResponse getFineByIssueId(Long issueId) {
        FineEntity fine = fineRepository.findByIssue_Id(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("No fine found for issue id: " + issueId));
        return mapToResponse(fine);
    }

    @Override
    public List<FineResponse> getAllFines() {
        return fineRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<FineResponse> getUnpaidFines() {
        return fineRepository.findByFineStatus(FineStatus.UNPAID)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<FineResponse> getFinesByStudent(Long studentId) {
        return fineRepository.findByIssue_Student_Id(studentId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private FineResponse mapToResponse(FineEntity fine) {
        BookIssueEntity issue = fine.getIssue();
        return new FineResponse(
                fine.getId(),
                issue.getId(),
                issue.getStudent().getId(),
                issue.getStudent().getFirstName() + " " + issue.getStudent().getLastName(),
                issue.getBook().getTitle(),
                issue.getDueDate(),
                issue.getReturnDate(),
                fine.getFineAmount(),
                fine.getFineStatus(),
                fine.getPaymentDate()
        );
    }
}