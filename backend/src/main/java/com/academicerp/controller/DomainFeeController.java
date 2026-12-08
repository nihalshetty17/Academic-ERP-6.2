package com.academicerp.controller;

import com.academicerp.dto.DomainFeeDetailsDto;
import com.academicerp.dto.DomainFeeDto;
import com.academicerp.dto.DomainFeeRequest;
import com.academicerp.dto.MessageResponse;
import com.academicerp.service.DomainFeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * ADMIN (Accounts employee) only: CRUD of fees added to a whole domain.
 * Creating one adds the fee to every student of that domain.
 */
@RestController
@RequestMapping("/api/admin/domain-fees")
public class DomainFeeController {

    private final DomainFeeService domainFeeService;

    public DomainFeeController(DomainFeeService domainFeeService) {
        this.domainFeeService = domainFeeService;
    }

    @GetMapping
    public List<DomainFeeDto> getDomainFees() {
        return domainFeeService.getAllDomainFees();
    }

    @GetMapping("/{domainFeeId}")
    public DomainFeeDetailsDto getDomainFee(@PathVariable Long domainFeeId) {
        return domainFeeService.getDomainFee(domainFeeId);
    }

    @PostMapping
    public ResponseEntity<DomainFeeDetailsDto> createDomainFee(@Valid @RequestBody DomainFeeRequest request) {
        DomainFeeDetailsDto created = domainFeeService.createDomainFee(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{domainFeeId}")
    public DomainFeeDetailsDto updateDomainFee(@PathVariable Long domainFeeId,
                                               @Valid @RequestBody DomainFeeRequest request) {
        return domainFeeService.updateDomainFee(domainFeeId, request);
    }

    @DeleteMapping("/{domainFeeId}")
    public MessageResponse deleteDomainFee(@PathVariable Long domainFeeId) {
        int deletedCount = domainFeeService.deleteDomainFee(domainFeeId);
        return new MessageResponse("Domain fee " + domainFeeId + " was deleted, together with "
                + deletedCount + " student fee(s).");
    }
}
