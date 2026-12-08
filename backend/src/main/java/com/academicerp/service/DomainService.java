package com.academicerp.service;

import com.academicerp.dto.DomainDto;
import com.academicerp.entity.Domain;
import com.academicerp.repository.DomainRepository;
import com.academicerp.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/** Domains for drop-down lists, with the number of students in each. */
@Service
@Transactional(readOnly = true)
public class DomainService {

    private final DomainRepository domainRepository;
    private final StudentRepository studentRepository;

    public DomainService(DomainRepository domainRepository, StudentRepository studentRepository) {
        this.domainRepository = domainRepository;
        this.studentRepository = studentRepository;
    }

    public List<DomainDto> getAllDomains() {
        List<DomainDto> result = new ArrayList<>();
        for (Domain domain : domainRepository.findAllByOrderByNameAsc()) {
            DomainDto dto = new DomainDto();
            dto.setDomainId(domain.getDomainId());
            dto.setCode(domain.getCode());
            dto.setName(domain.getName());
            dto.setStudentCount(studentRepository.countByDomain_DomainId(domain.getDomainId()));
            result.add(dto);
        }
        return result;
    }
}
