package com.academicerp.controller;

import com.academicerp.dto.AdminDashboardDto;
import com.academicerp.dto.AdminStudentDto;
import com.academicerp.dto.DomainDto;
import com.academicerp.dto.StudentProfileDto;
import com.academicerp.service.DomainService;
import com.academicerp.service.FeeService;
import com.academicerp.service.StudentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** ADMIN (Accounts employee) only: dashboard, domains and students. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final FeeService feeService;
    private final StudentService studentService;
    private final DomainService domainService;

    public AdminController(FeeService feeService, StudentService studentService, DomainService domainService) {
        this.feeService = feeService;
        this.studentService = studentService;
        this.domainService = domainService;
    }

    // GET /api/admin/dashboard
    @GetMapping("/dashboard")
    public AdminDashboardDto getDashboard() {
        return feeService.getAdminDashboard();
    }

    // GET /api/admin/domains
    @GetMapping("/domains")
    public List<DomainDto> getDomains() {
        return domainService.getAllDomains();
    }

    // GET /api/admin/students?search=MT2025&domainId=1   (both optional)
    @GetMapping("/students")
    public List<AdminStudentDto> getStudents(@RequestParam(required = false) String search,
                                             @RequestParam(required = false) Long domainId) {
        return studentService.searchStudents(search, domainId);
    }

    // GET /api/admin/students/{studentId}
    @GetMapping("/students/{studentId}")
    public StudentProfileDto getStudent(@PathVariable Long studentId) {
        return studentService.getProfileByStudentId(studentId);
    }
}
