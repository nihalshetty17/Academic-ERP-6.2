package com.academicerp.service;

import com.academicerp.dto.DomainFeeDetailsDto;
import com.academicerp.dto.DomainFeeDto;
import com.academicerp.dto.DomainFeeRequest;
import com.academicerp.entity.Domain;
import com.academicerp.entity.DomainFee;
import com.academicerp.entity.Fee;
import com.academicerp.entity.FeeStatus;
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
import java.util.ArrayList;
import java.util.List;

/**
 * Fees added to a whole DOMAIN.
 * Creating a domain fee inserts one row in "fees" for EVERY student of the domain.
 * Updating / deleting a domain fee changes all those rows together.
 * Each method is one transaction: either all students are changed, or none.
 */
@Service
@Transactional(readOnly = true)
public class DomainFeeService {

    private final DomainFeeRepository domainFeeRepository;
    private final DomainRepository domainRepository;
    private final StudentRepository studentRepository;
    private final FeeRepository feeRepository;
    private final FeeService feeService;

    public DomainFeeService(DomainFeeRepository domainFeeRepository, DomainRepository domainRepository,
                            StudentRepository studentRepository, FeeRepository feeRepository,
                            FeeService feeService) {
        this.domainFeeRepository = domainFeeRepository;
        this.domainRepository = domainRepository;
        this.studentRepository = studentRepository;
        this.feeRepository = feeRepository;
        this.feeService = feeService;
    }

    // ===================== READ =====================

    public List<DomainFeeDto> getAllDomainFees() {
        List<DomainFeeDto> result = new ArrayList<>();
        for (DomainFee domainFee : domainFeeRepository.findAllByOrderByDomainFeeIdDesc()) {
            DomainFeeDto dto = new DomainFeeDto();
            fillSummary(dto, domainFee);
            result.add(dto);
        }
        return result;
    }

    public DomainFeeDetailsDto getDomainFee(Long domainFeeId) {
        return toDetailsDto(findDomainFee(domainFeeId));
    }

    private DomainFee findDomainFee(Long domainFeeId) {
        return domainFeeRepository.findById(domainFeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Domain fee " + domainFeeId + " was not found."));
    }

    // ===================== CREATE =====================

    @Transactional
    public DomainFeeDetailsDto createDomainFee(DomainFeeRequest request) {
        Domain domain = domainRepository.findById(request.getDomainId())
                .orElseThrow(() -> new ResourceNotFoundException("Domain " + request.getDomainId() + " was not found."));

        String description = request.getDescription().trim();
        feeService.validateDates(request.getBillDate(), request.getDueDate());

        // Rule 1: the domain must have students
        List<Student> students = studentRepository.findByDomain_DomainIdOrderByRollNumberAsc(domain.getDomainId());
        if (students.isEmpty()) {
            throw new BadRequestException("Domain " + domain.getName()
                    + " has no students, so the fee cannot be added to it.");
        }

        // Rule 2: the same domain fee cannot be added twice
        if (domainFeeRepository.existsByDomain_DomainIdAndDescriptionIgnoreCaseAndDueDate(
                domain.getDomainId(), description, request.getDueDate())) {
            throw new DuplicateResourceException("The fee '" + description + "' due on " + request.getDueDate()
                    + " has already been added to " + domain.getName() + ".");
        }

        // Rule 3: no student may already have this exact fee individually
        List<String> alreadyCharged = new ArrayList<>();
        for (Student student : students) {
            if (feeRepository.existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDate(
                    student.getStudentId(), description, request.getDueDate())) {
                alreadyCharged.add(student.getRollNumber());
            }
        }
        if (!alreadyCharged.isEmpty()) {
            throw new DuplicateResourceException("These students already have the fee '" + description
                    + "' due on " + request.getDueDate() + ": " + String.join(", ", alreadyCharged) + ".");
        }

        // Save the domain fee, then one fee row per student
        DomainFee domainFee = new DomainFee();
        domainFee.setDomain(domain);
        copyFields(domainFee, request, description);
        DomainFee savedDomainFee = domainFeeRepository.save(domainFee);

        for (Student student : students) {
            Fee fee = new Fee();
            fee.setStudent(student);
            fee.setDomainFee(savedDomainFee);
            copyFieldsToFee(fee, savedDomainFee);
            feeRepository.save(fee);
            savedDomainFee.getFees().add(fee);   // keep the in-memory list in sync for the response
        }

        return toDetailsDto(savedDomainFee);
    }

    // ===================== UPDATE =====================

    @Transactional
    public DomainFeeDetailsDto updateDomainFee(Long domainFeeId, DomainFeeRequest request) {
        DomainFee domainFee = findDomainFee(domainFeeId);

        if (!domainFee.getDomain().getDomainId().equals(request.getDomainId())) {
            throw new BadRequestException("The domain of an existing domain fee cannot be changed.");
        }

        String description = request.getDescription().trim();
        feeService.validateDates(request.getBillDate(), request.getDueDate());

        if (domainFeeRepository.existsByDomain_DomainIdAndDescriptionIgnoreCaseAndDueDateAndDomainFeeIdNot(
                domainFee.getDomain().getDomainId(), description, request.getDueDate(), domainFeeId)) {
            throw new DuplicateResourceException("Another domain fee '" + description + "' due on "
                    + request.getDueDate() + " already exists for this domain.");
        }

        // Check every student's fee before changing anything
        List<String> paidMoreThanNewAmount = new ArrayList<>();
        List<String> duplicates = new ArrayList<>();
        for (Fee fee : domainFee.getFees()) {
            BigDecimal paid = feeService.calculateTotalPaid(fee);
            if (paid.compareTo(request.getAmount()) > 0) {
                paidMoreThanNewAmount.add(fee.getStudent().getRollNumber() + " (paid Rs. " + paid + ")");
            }
            if (feeRepository.existsByStudent_StudentIdAndDescriptionIgnoreCaseAndDueDateAndFeeIdNot(
                    fee.getStudent().getStudentId(), description, request.getDueDate(), fee.getFeeId())) {
                duplicates.add(fee.getStudent().getRollNumber());
            }
        }
        if (!paidMoreThanNewAmount.isEmpty()) {
            throw new BadRequestException("The new amount Rs. " + request.getAmount()
                    + " is less than what these students have already paid: "
                    + String.join(", ", paidMoreThanNewAmount) + ".");
        }
        if (!duplicates.isEmpty()) {
            throw new DuplicateResourceException("These students already have another fee '" + description
                    + "' due on " + request.getDueDate() + ": " + String.join(", ", duplicates) + ".");
        }

        // All checks passed: update the domain fee and every linked student fee
        copyFields(domainFee, request, description);
        for (Fee fee : domainFee.getFees()) {
            copyFieldsToFee(fee, domainFee);
        }
        // Changes are saved automatically when the transaction ends (JPA "dirty checking")
        return toDetailsDto(domainFee);
    }

    // ===================== DELETE =====================

    /** Deletes the domain fee and every student fee created from it. Returns how many were deleted. */
    @Transactional
    public int deleteDomainFee(Long domainFeeId) {
        DomainFee domainFee = findDomainFee(domainFeeId);

        int studentsWithPayments = 0;
        for (Fee fee : domainFee.getFees()) {
            if (!fee.getPayments().isEmpty()) {
                studentsWithPayments++;
            }
        }
        if (studentsWithPayments > 0) {
            throw new DuplicateResourceException("Domain fee " + domainFeeId + " cannot be deleted because "
                    + studentsWithPayments + " student(s) have already made payments towards it.");
        }

        int deletedCount = domainFee.getFees().size();
        feeRepository.deleteAll(domainFee.getFees());
        domainFeeRepository.delete(domainFee);
        return deletedCount;
    }

    // ===================== helpers =====================

    private void copyFields(DomainFee domainFee, DomainFeeRequest request, String description) {
        domainFee.setFeeType(request.getFeeType());
        domainFee.setDescription(description);
        domainFee.setAmount(request.getAmount());
        domainFee.setBillDate(request.getBillDate());
        domainFee.setDueDate(request.getDueDate());
    }

    private void copyFieldsToFee(Fee fee, DomainFee domainFee) {
        fee.setFeeType(domainFee.getFeeType());
        fee.setDescription(domainFee.getDescription());
        fee.setAmount(domainFee.getAmount());
        fee.setBillDate(domainFee.getBillDate());
        fee.setDueDate(domainFee.getDueDate());
    }

    private void fillSummary(DomainFeeDto dto, DomainFee domainFee) {
        dto.setDomainFeeId(domainFee.getDomainFeeId());
        dto.setDomainId(domainFee.getDomain().getDomainId());
        dto.setDomainCode(domainFee.getDomain().getCode());
        dto.setDomainName(domainFee.getDomain().getName());
        dto.setFeeType(domainFee.getFeeType());
        dto.setDescription(domainFee.getDescription());
        dto.setAmount(domainFee.getAmount());
        dto.setBillDate(domainFee.getBillDate());
        dto.setDueDate(domainFee.getDueDate());

        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalCollected = BigDecimal.ZERO;
        int withPayments = 0;
        int fullyPaid = 0;
        for (Fee fee : domainFee.getFees()) {
            BigDecimal paid = feeService.calculateTotalPaid(fee);
            totalBilled = totalBilled.add(fee.getAmount());
            totalCollected = totalCollected.add(paid);
            if (!fee.getPayments().isEmpty()) {
                withPayments++;
            }
            if (feeService.calculateStatus(fee, paid) == FeeStatus.PAID) {
                fullyPaid++;
            }
        }
        dto.setStudentCount(domainFee.getFees().size());
        dto.setStudentsWithPayments(withPayments);
        dto.setPaidStudentCount(fullyPaid);
        dto.setTotalBilled(totalBilled);
        dto.setTotalCollected(totalCollected);
    }

    private DomainFeeDetailsDto toDetailsDto(DomainFee domainFee) {
        DomainFeeDetailsDto dto = new DomainFeeDetailsDto();
        fillSummary(dto, domainFee);
        dto.setFees(feeService.toFeeDtos(domainFee.getFees()));
        return dto;
    }
}
