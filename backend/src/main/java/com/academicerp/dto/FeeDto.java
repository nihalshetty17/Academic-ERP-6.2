package com.academicerp.dto;

import com.academicerp.entity.FeeStatus;
import com.academicerp.entity.FeeType;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * One fee of one student, with calculated totals.
 * source = "DOMAIN" if it was added to the whole domain, "INDIVIDUAL" otherwise.
 */
public class FeeDto {

    private Long feeId;
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private String domainName;
    private FeeType feeType;
    private String description;
    private BigDecimal amount;
    private LocalDate billDate;
    private LocalDate dueDate;
    private BigDecimal totalPaid;
    private BigDecimal balance;
    private FeeStatus status;
    private int paymentCount;
    private LocalDate lastPaymentDate;
    private Long domainFeeId;
    private String source;

    public Long getFeeId() { return feeId; }
    public void setFeeId(Long feeId) { this.feeId = feeId; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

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

    public BigDecimal getTotalPaid() { return totalPaid; }
    public void setTotalPaid(BigDecimal totalPaid) { this.totalPaid = totalPaid; }

    public BigDecimal getBalance() { return balance; }
    public void setBalance(BigDecimal balance) { this.balance = balance; }

    public FeeStatus getStatus() { return status; }
    public void setStatus(FeeStatus status) { this.status = status; }

    public int getPaymentCount() { return paymentCount; }
    public void setPaymentCount(int paymentCount) { this.paymentCount = paymentCount; }

    public LocalDate getLastPaymentDate() { return lastPaymentDate; }
    public void setLastPaymentDate(LocalDate lastPaymentDate) { this.lastPaymentDate = lastPaymentDate; }

    public Long getDomainFeeId() { return domainFeeId; }
    public void setDomainFeeId(Long domainFeeId) { this.domainFeeId = domainFeeId; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
}
