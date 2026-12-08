package com.academicerp.controller;

import com.academicerp.config.AppUserPrincipal;
import com.academicerp.dto.FeeDto;
import com.academicerp.dto.StudentDashboardDto;
import com.academicerp.dto.StudentProfileDto;
import com.academicerp.service.FeeService;
import com.academicerp.service.StudentService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * STUDENT role only (normal user). Read-only access to the student's OWN fee details.
 * The student is taken from the logged-in user, never from the URL.
 */
@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final StudentService studentService;
    private final FeeService feeService;

    public StudentController(StudentService studentService, FeeService feeService) {
        this.studentService = studentService;
        this.feeService = feeService;
    }

    // GET /api/student/profile
    @GetMapping("/profile")
    public StudentProfileDto getProfile(@AuthenticationPrincipal AppUserPrincipal principal) {
        return studentService.getProfileForUser(principal.getUserId());
    }

    // GET /api/student/dashboard
    @GetMapping("/dashboard")
    public StudentDashboardDto getDashboard(@AuthenticationPrincipal AppUserPrincipal principal) {
        return studentService.getDashboardForUser(principal.getUserId());
    }

    // GET /api/student/fees
    @GetMapping("/fees")
    public List<FeeDto> getMyFees(@AuthenticationPrincipal AppUserPrincipal principal) {
        Long studentId = studentService.getStudentIdForUser(principal.getUserId());
        return feeService.getFeesForStudent(studentId);
    }
}
