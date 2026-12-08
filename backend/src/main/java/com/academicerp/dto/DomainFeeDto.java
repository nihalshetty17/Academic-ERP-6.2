package com.academicerp.dto;

import com.academicerp.entity.FeeType;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * A fee that was added to a whole domain, with totals over all its students.
 */
public class DomainFeeDto {

    private Long domainFeeId;
    private Long domainId;
    private String domainCode;
    private String domainName;
    private FeeType feeType;
    private String description;
    private BigDecimal amount;
    private LocalDate billDate;
    private LocalDate dueDate;
    private int studentCount;
    private int studentsWithPayments;
    private int paidStudentCount;
    private BigDecimal totalBilled;
    private BigDecimal totalCollected;

    public Long getDomainFeeId() { return domainFeeId; }
    public void setDomainFeeId(Long domainFeeId) { this.domainFeeId = domainFeeId; }

    public Long getDomainId() { return domainId; }
    public void setDomainId(Long domainId) { this.domainId = domainId; }

    public String getDomainCode() { return domainCode; }
    public void setDomainCode(String domainCode) { this.domainCode = domainCode; }

    public String getDomainName() { return domainName; }
    public void setDomainName(String domainName) { this.domainName = domainName; }

    public FeeType getFeeType() { return feeType; }
    public void setFeeType(FeeType feeType) { this.feeType = feeType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public LocalDate getBillDate() { return billDate; }
    public void setBillDate(LocalDate billDate) { this.billDate = billDate; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public int getStudentCount() { return studentCount; }
    public void setStudentCount(int studentCount) { this.studentCount = studentCount; }

    public int getStudentsWithPayments() { return studentsWithPayments; }
    public void setStudentsWithPayments(int studentsWithPayments) { this.studentsWithPayments = studentsWithPayments; }

    public int getPaidStudentCount() { return paidStudentCount; }
    public void setPaidStudentCount(int paidStudentCount) { this.paidStudentCount = paidStudentCount; }

    public BigDecimal getTotalBilled() { return totalBilled; }
    public void setTotalBilled(BigDecimal totalBilled) { this.totalBilled = totalBilled; }

    public BigDecimal getTotalCollected() { return totalCollected; }
    public void setTotalCollected(BigDecimal totalCollected) { this.totalCollected = totalCollected; }
}
