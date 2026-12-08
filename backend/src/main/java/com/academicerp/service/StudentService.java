package com.academicerp.service;

import com.academicerp.dto.AdminStudentDto;
import com.academicerp.dto.FeeDto;
import com.academicerp.dto.StudentDashboardDto;
import com.academicerp.dto.StudentProfileDto;
import com.academicerp.entity.FeeStatus;
import com.academicerp.entity.Student;
import com.academicerp.exception.ResourceNotFoundException;
import com.academicerp.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** Student profile, student dashboard and the Admin's student list. */
@Service
@Transactional(readOnly = true)
public class StudentService {

    private final StudentRepository studentRepository;
    private final FeeService feeService;

    public StudentService(StudentRepository studentRepository, FeeService feeService) {
        this.studentRepository = studentRepository;
        this.feeService = feeService;
    }

    /**
     * Finds the student linked to the logged-in user.
     * Student endpoints ALWAYS use this (never an id from the URL),
     * so a student can only ever see their own fees.
     */
    public Long getStudentIdForUser(Long userId) {
        return findStudentForUser(userId).getStudentId();
    }

    private Student findStudentForUser(Long userId) {
        return studentRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No student profile is linked to this account."));
    }

    public StudentProfileDto getProfileForUser(Long userId) {
        return toProfileDto(findStudentForUser(userId));
    }

    public StudentProfileDto getProfileByStudentId(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student " + studentId + " was not found."));
        return toProfileDto(student);
    }

    public StudentDashboardDto getDashboardForUser(Long userId) {
        StudentProfileDto profile = getProfileForUser(userId);
        List<FeeDto> fees = feeService.getFeesForStudent(profile.getStudentId());

        BigDecimal totalFees = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        int paidCount = 0;
        int pendingCount = 0;
        int overdueCount = 0;
        for (FeeDto fee : fees) {
            totalFees = totalFees.add(fee.getAmount());
            totalPaid = totalPaid.add(fee.getTotalPaid());
            if (fee.getStatus() == FeeStatus.PAID) {
                paidCount++;
            } else {
                pendingCount++;
            }
            if (fee.getStatus() == FeeStatus.OVERDUE) {
                overdueCount++;
            }
        }

        StudentDashboardDto dashboard = new StudentDashboardDto();
        dashboard.setProfile(profile);
        dashboard.setTotalFees(totalFees);
        dashboard.setTotalPaid(totalPaid);
        dashboard.setOutstandingAmount(totalFees.subtract(totalPaid));
        dashboard.setFeeCount(fees.size());
        dashboard.setPaidCount(paidCount);
        dashboard.setPendingCount(pendingCount);
        dashboard.setOverdueCount(overdueCount);
        return dashboard;
    }

    /** Admin: students filtered by domain and/or search text (roll number or name). */
    public List<AdminStudentDto> searchStudents(String search, Long domainId) {
        String text = "";
        if (search != null) {
            text = search.trim().toLowerCase();
        }

        List<Student> students;
        if (domainId != null) {
            students = studentRepository.findByDomain_DomainIdOrderByRollNumberAsc(domainId);
        } else if (!text.isEmpty()) {
            students = studentRepository
                    .findByRollNumberContainingIgnoreCaseOrUser_FullNameContainingIgnoreCaseOrderByRollNumberAsc(text, text);
        } else {
            students = studentRepository.findAllByOrderByRollNumberAsc();
        }

        List<AdminStudentDto> result = new ArrayList<>();
        for (Student student : students) {
            String roll = student.getRollNumber().toLowerCase();
            String name = student.getUser().getFullName().toLowerCase();
            // When filtering by domain, also apply the search text here
            if (text.isEmpty() || roll.contains(text) || name.contains(text)) {
                result.add(toAdminStudentDto(student));
            }
        }
        return result;
    }

    private AdminStudentDto toAdminStudentDto(Student student) {
        List<FeeDto> fees = feeService.getFeesForStudent(student.getStudentId());
        BigDecimal totalFees = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        for (FeeDto fee : fees) {
            totalFees = totalFees.add(fee.getAmount());
            totalPaid = totalPaid.add(fee.getTotalPaid());
        }

        AdminStudentDto dto = new AdminStudentDto();
        dto.setStudentId(student.getStudentId());
        dto.setFullName(student.getUser().getFullName());
        dto.setEmail(student.getUser().getEmail());
        dto.setRollNumber(student.getRollNumber());
        dto.setDomainId(student.getDomain().getDomainId());
        dto.setDomainName(student.getDomain().getName());
        dto.setAdmissionYear(student.getAdmissionYear());
        dto.setFeeCount(fees.size());
        dto.setTotalFees(totalFees);
        dto.setTotalPaid(totalPaid);
        dto.setOutstandingAmount(totalFees.subtract(totalPaid));
        return dto;
    }

    public StudentProfileDto toProfileDto(Student student) {
        StudentProfileDto dto = new StudentProfileDto();
        dto.setStudentId(student.getStudentId());
        dto.setFullName(student.getUser().getFullName());
        dto.setEmail(student.getUser().getEmail());
        dto.setRollNumber(student.getRollNumber());
        dto.setDomainId(student.getDomain().getDomainId());
        dto.setDomainCode(student.getDomain().getCode());
        dto.setDomainName(student.getDomain().getName());
        dto.setAdmissionYear(student.getAdmissionYear());
        return dto;
    }
}
