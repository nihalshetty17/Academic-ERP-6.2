package com.academicerp.service;

import com.academicerp.dto.AdminDashboardDto;
import com.academicerp.dto.FeeDto;
import com.academicerp.dto.FeeRequest;
import com.academicerp.entity.Fee;
import com.academicerp.entity.FeeStatus;
import com.academicerp.entity.Payment;
import com.academicerp.entity.Student;
import com.academicerp.exception.BadRequestException;
import com.academicerp.exception.DuplicateResourceException;
import com.academicerp.exception.ResourceNotFoundException;
import com.academicerp.repository.DomainFeeRepository;
import com.academicerp.repository.DomainRepository;
import com.academicerp.repository.FeeRepository;
import com.academicerp.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Create / Read / Update / Delete of ONE student's fee, plus the calculations
 * (total paid, balance, status) used everywhere in the application.
 *
 * readOnly = true: methods only read data unless they say @Transactional themselves.
 */
@Service
@Transactional(readOnly = true)
public class FeeService {

    private final FeeRepository feeRepository;
    private final StudentRepository studentRepository;
    private final DomainRepository domainRepository;
    private final DomainFeeRepository domainFeeRepository;

    public FeeService(FeeRepository feeRepository, StudentRepository studentRepository,
                      DomainRepository domainRepository, DomainFeeRepository domainFeeRepository) {
        this.feeRepository = feeRepository;
        this.studentRepository = studentRepository;
        this.domainRepository = domainRepository;
        this.domainFeeRepository = domainFeeRepository;
    }

    // ===================== Calculations =====================

    /** Adds up every payment made towards the fee. */
    public BigDecimal calculateTotalPaid(Fee fee) {
        BigDecimal total = BigDecimal.ZERO;
        for (Payment payment : fee.getPayments()) {
            total = total.add(payment.getAmount());
        }
        return total;
    }

    /**
     * Status rules (checked in this order):
     *  1. nothing left to pay          -> PAID
     *  2. due date passed, money left  -> OVERDUE
     *  3. something paid, money left   -> PARTIALLY_PAID
     *  4. nothing paid yet             -> PENDING
     */
    public FeeStatus calculateStatus(Fee fee, BigDecimal totalPaid) {
        BigDecimal balance = fee.getAmount().subtract(totalPaid);
        if (balance.compareTo(BigDecimal.ZERO) <= 0) {
            return FeeStatus.PAID;
        }
        if (fee.getDueDate().isBefore(LocalDate.now())) {
            return FeeStatus.OVERDUE;
        }
        if (totalPaid.compareTo(BigDecimal.ZERO) > 0) {
            return FeeStatus.PARTIALLY_PAID;
        }
        return FeeStatus.PENDING;
    }

    /** Entity -> DTO, including the calculated totals. */
    public FeeDto toFeeDto(Fee fee) {
        BigDecimal totalPaid = calculateTotalPaid(fee);
        Student student = fee.getStudent();

        FeeDto dto = new FeeDto();
        dto.setFeeId(fee.getFeeId());
        dto.setStudentId(student.getStudentId());
        dto.setStudentName(student.getUser().getFullName());
        dto.setRollNumber(student.getRollNumber());
        dto.setDomainName(student.getDomain().getName());
        dto.setFeeType(fee.getFeeType());
        dto.setDescription(fee.getDescription());
        dto.setAmount(fee.getAmount());
        dto.setBillDate(fee.getBillDate());
        dto.setDueDate(fee.getDueDate());
        dto.setTotalPaid(totalPaid);
        dto.setBalance(fee.getAmount().subtract(totalPaid));
        dto.setStatus(calculateStatus(fee, totalPaid));
        dto.setPaymentCount(fee.getPayments().size());

        LocalDate lastPaymentDate = null;
        for (Payment payment : fee.getPayments()) {
            if (lastPaymentDate == null || payment.getPaymentDate().isAfter(lastPaymentDate)) {
                lastPaymentDate = payment.getPaymentDate();
            }
        }
        dto.setLastPaymentDate(lastPaymentDate);

        if (fee.getDomainFee() != null) {
            dto.setDomainFeeId(fee.getDomainFee().getDomainFeeId());
            dto.setSource("DOMAIN");
        } else {
            dto.setSource("INDIVIDUAL");
        }
        return dto;
    }

    public List<FeeDto> toFeeDtos(List<Fee> fees) {
        List<FeeDto> result = new ArrayList<>();
        for (Fee fee : fees) {
            result.add(toFeeDto(fee));
        }
        return result;
    }

    /** Shared date rule for individual fees and domain fees. */
    public void validateDates(LocalDate billDate, LocalDate dueDate) {
        if (dueDate.isBefore(billDate)) {
            throw new BadRequestException("Due date cannot be earlier than the bill date.");
        }
    }

    // ===================== READ =====================

    public Fee findFee(Long feeId) {
        return feeRepository.findById(feeId)
                .orElseThrow(() -> new ResourceNotFoundException("Fee " + feeId + " was not found."));
    }

    public FeeDto getFee(Long feeId) {
        return toFeeDto(findFee(feeId));
    }

    /** Admin list. Optional filters: one student, or one domain. */
    public List<FeeDto> getFees(Long studentId, Long domainId) {
        if (studentId != null) {
            if (!studentRepository.existsById(studentId)) {
                throw new ResourceNotFoundException("Student " + studentId + " was not found.");
            }
            return toFeeDtos(feeRepository.findByStudent_StudentIdOrderByDueDateAsc(studentId));
        }
        if (domainId != null) {
            if (!domainRepository.existsById(domainId)) {
                throw new ResourceNotFoundException("Domain " + domainId + " was not found.");
            }
            return toFeeDtos(feeRepository.findByStudent_Domain_DomainIdOrderByFeeIdDesc(domainId));
        }
        return toFeeDtos(feeRepository.findAllByOrderByFeeIdDesc());
    }

    /** Student view: only the fees of the logged-in student. */
    public List<FeeDto> getFeesForStudent(Long studentId) {
        return toFeeDtos(feeRepository.findByStudent_StudentIdOrderByDueDateAsc(studentId));
    }

    // ===================== CREATE =====================

    /** Adds a fee to ONE student. */
    @Transactional
    public FeeDto createFee(FeeRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student " + request.getStudentId() + " was not found."));

        String description = request.getDescription().trim();
        validateDates(request.getBillDate(), request.getDueDate());

        if (feeRepository.existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDate(
                student.getStudentId(), description, request.getDueDate())) {
            throw new DuplicateResourceException("Student " + student.getRollNumber()
                    + " already has a fee '" + description + "' due on " + request.getDueDate() + ".");
        }

        Fee fee = new Fee();
        fee.setStudent(student);
        fee.setDomainFee(null);          // individual fee
        copyFields(fee, request, description);

        Fee saved = feeRepository.save(fee);
        return toFeeDto(saved);
    }

    // ===================== UPDATE =====================

    @Transactional
    public FeeDto updateFee(Long feeId, FeeRequest request) {
        Fee fee = findFee(feeId);

        // The student of a fee is fixed. To charge someone else, delete and add again.
        if (!fee.getStudent().getStudentId().equals(request.getStudentId())) {
            throw new BadRequestException("The student of an existing fee cannot be changed.");
        }

        String description = request.getDescription().trim();
        validateDates(request.getBillDate(), request.getDueDate());

        // The new amount cannot be less than what the student has already paid
        BigDecimal totalPaid = calculateTotalPaid(fee);
        if (request.getAmount().compareTo(totalPaid) < 0) {
            throw new BadRequestException("Amount cannot be less than the amount already paid (Rs. " + totalPaid + ").");
        }

        if (feeRepository.existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDateAndFeeIdNot(
                fee.getStudent().getStudentId(), description, request.getDueDate(), feeId)) {
            throw new DuplicateResourceException("This student already has another fee '" + description
                    + "' due on " + request.getDueDate() + ".");
        }

        copyFields(fee, request, description);

        // Editing one student's copy of a domain fee makes it an individual fee,
        // so later changes to the domain fee no longer overwrite this student's fee.
        fee.setDomainFee(null);

        return toFeeDto(feeRepository.save(fee));
    }

    private void copyFields(Fee fee, FeeRequest request, String description) {
        fee.setFeeType(request.getFeeType());
        fee.setDescription(description);
        fee.setAmount(request.getAmount());
        fee.setBillDate(request.getBillDate());
        fee.setDueDate(request.getDueDate());
    }

    // ===================== DELETE =====================

    @Transactional
    public void deleteFee(Long feeId) {
        Fee fee = findFee(feeId);
        int paymentCount = fee.getPayments().size();
        if (paymentCount > 0) {
            throw new DuplicateResourceException("Fee " + feeId + " cannot be deleted because "
                    + paymentCount + " payment(s) have already been made towards it.");
        }
        feeRepository.delete(fee);
    }

    // ===================== Dashboard =====================

    public AdminDashboardDto getAdminDashboard() {
        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalCollected = BigDecimal.ZERO;
        int paid = 0;
        int partiallyPaid = 0;
        int pending = 0;
        int overdue = 0;

        List<Fee> allFees = feeRepository.findAll();
        for (Fee fee : allFees) {
            BigDecimal feePaid = calculateTotalPaid(fee);
            totalBilled = totalBilled.add(fee.getAmount());
            totalCollected = totalCollected.add(feePaid);

            FeeStatus status = calculateStatus(fee, feePaid);
            if (status == FeeStatus.PAID) {
                paid++;
            } else if (status == FeeStatus.PARTIALLY_PAID) {
                partiallyPaid++;
            } else if (status == FeeStatus.PENDING) {
                pending++;
            } else {
                overdue++;
            }
        }

        AdminDashboardDto dto = new AdminDashboardDto();
        dto.setTotalStudents((int) studentRepository.count());
        dto.setTotalDomains((int) domainRepository.count());
        dto.setTotalFeeRecords(allFees.size());
        dto.setDomainFeeCount((int) domainFeeRepository.count());
        dto.setTotalBilled(totalBilled);
        dto.setTotalCollected(totalCollected);
        dto.setTotalOutstanding(totalBilled.subtract(totalCollected));
        dto.setPaidFees(paid);
        dto.setPartiallyPaidFees(partiallyPaid);
        dto.setPendingFees(pending);
        dto.setOverdueFees(overdue);
        return dto;
    }
}
