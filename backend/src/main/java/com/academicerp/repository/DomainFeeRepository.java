package com.academicerp.repository;

import com.academicerp.entity.DomainFee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

/** Database access for the domain_fees table. */
public interface DomainFeeRepository extends JpaRepository<DomainFee, Long> {

    List<DomainFee> findAllByOrderByDomainFeeIdDesc();

    boolean existsByDomain_DomainIdAndDescriptionIgnoreCaseAndDueDate(
            Long domainId, String description, LocalDate dueDate);

    boolean existsByDomain_DomainIdAndDescriptionIgnoreCaseAndDueDateAndDomainFeeIdNot(
            Long domainId, String description, LocalDate dueDate, Long domainFeeId);
}
