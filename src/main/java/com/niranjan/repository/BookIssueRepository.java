package com.niranjan.repository;

import com.niranjan.entity.BookIssueEntity;
import com.niranjan.entity.IssueStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface BookIssueRepository extends JpaRepository<BookIssueEntity, Long> {

    boolean existsByStudent_IdAndBook_IdAndIssueStatus(Long studentId, Long bookId, IssueStatus status);

    long countByStudent_IdAndIssueStatus(Long studentId, IssueStatus status);

    List<BookIssueEntity> findByStudent_Id(Long studentId);

    List<BookIssueEntity> findByIssueStatus(IssueStatus status);

    List<BookIssueEntity> findByIssueStatusAndDueDateBefore(IssueStatus status, LocalDate date);

    long countByIssueStatus(IssueStatus status);

    long countByIssueStatusAndDueDateBefore(IssueStatus status, LocalDate date);
}