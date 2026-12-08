package com.academicerp.repository;

import com.academicerp.entity.Fee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

/** Database access for the fees table. */
public interface FeeRepository extends JpaRepository<Fee, Long> {

    List<Fee> findAllByOrderByFeeIdDesc();

    List<Fee> findByStudent_StudentIdOrderByDueDateAsc(Long studentId);

    List<Fee> findByStudent_Domain_DomainIdOrderByFeeIdDesc(Long domainId);

    // Duplicate check: does this student already have a fee with the same description and due date?
    boolean existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDate(
            Long studentId, String description, LocalDate dueDate);

    // Same check, but ignoring the fee that is being edited
    boolean existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDateAndFeeIdNot(
            Long studentId, String description, LocalDate dueDate, Long feeId);
}
