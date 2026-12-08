package com.academicerp.controller;

import com.academicerp.dto.FeeDto;
import com.academicerp.dto.FeeRequest;
import com.academicerp.dto.MessageResponse;
import com.academicerp.service.FeeService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * ADMIN (Accounts employee) only: CRUD of a single student's fee.
 *   C - POST   /api/admin/fees
 *   R - GET    /api/admin/fees  and  /api/admin/fees/{feeId}
 *   U - PUT    /api/admin/fees/{feeId}
 *   D - DELETE /api/admin/fees/{feeId}
 */
@RestController
@RequestMapping("/api/admin/fees")
public class FeeController {

    private final FeeService feeService;

    public FeeController(FeeService feeService) {
        this.feeService = feeService;
    }

    // GET /api/admin/fees?studentId=1  or  ?domainId=2  or no filter
    @GetMapping
    public List<FeeDto> getFees(@RequestParam(required = false) Long studentId,
                                @RequestParam(required = false) Long domainId) {
        return feeService.getFees(studentId, domainId);
    }

    @GetMapping("/{feeId}")
    public FeeDto getFee(@PathVariable Long feeId) {
        return feeService.getFee(feeId);
    }

    @PostMapping
    public ResponseEntity<FeeDto> createFee(@Valid @RequestBody FeeRequest request) {
        FeeDto created = feeService.createFee(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{feeId}")
    public FeeDto updateFee(@PathVariable Long feeId, @Valid @RequestBody FeeRequest request) {
        return feeService.updateFee(feeId, request);
    }

    @DeleteMapping("/{feeId}")
    public MessageResponse deleteFee(@PathVariable Long feeId) {
        feeService.deleteFee(feeId);
        return new MessageResponse("Fee " + feeId + " was deleted.");
    }
}
