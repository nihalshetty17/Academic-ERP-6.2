package com.academicerp.repository;

import com.academicerp.entity.Domain;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Database access for the domains table. */
public interface DomainRepository extends JpaRepository<Domain, Long> {

    List<Domain> findAllByOrderByNameAsc();
}
