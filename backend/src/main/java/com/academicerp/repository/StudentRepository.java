package com.academicerp.repository;

import com.academicerp.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/** Database access for the students table. Spring Data JPA writes the SQL from the method names. */
public interface StudentRepository extends JpaRepository<Student, Long> {

    // The student profile that belongs to a logged-in user
    Optional<Student> findByUser_UserId(Long userId);

    List<Student> findAllByOrderByRollNumberAsc();

    // All students of one domain (used when a fee is added to a whole domain)
    List<Student> findByDomain_DomainIdOrderByRollNumberAsc(Long domainId);

    long countByDomain_DomainId(Long domainId);

    // Search: roll number OR name contains the text
    List<Student> findByRollNumberContainingIgnoreCaseOrUser_FullNameContainingIgnoreCaseOrderByRollNumberAsc(
            String rollNumberText, String nameText);
}
