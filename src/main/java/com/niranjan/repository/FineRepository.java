package com.niranjan.repository;

import com.niranjan.entity.FineEntity;
import com.niranjan.entity.FineStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface FineRepository extends JpaRepository<FineEntity, Long> {

    Optional<FineEntity> findByIssue_Id(Long issueId);

    boolean existsByIssue_Id(Long issueId);

    List<FineEntity> findByFineStatus(FineStatus status);

    List<FineEntity> findByIssue_Student_Id(Long studentId);

    @Query("SELECT COALESCE(SUM(f.fineAmount), 0) FROM FineEntity f WHERE f.fineStatus = 'PAID'")
    BigDecimal sumPaidFines();
}