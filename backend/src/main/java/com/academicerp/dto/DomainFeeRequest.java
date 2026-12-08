package com.academicerp.dto;

import com.academicerp.entity.FeeType;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * JSON body for POST /api/admin/domain-fees (add a fee to EVERY student of a domain)
 * and PUT /api/admin/domain-fees/{domainFeeId}.
 */
public class DomainFeeRequest {

    @NotNull(message = "Domain is required")
    private Long domainId;

    @NotNull(message = "Fee type is required")
    private FeeType feeType;

    @NotBlank(message = "Description is required")
    @Size(max = 200, message = "Description can have at most 200 characters")
    private String description;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be greater than 0")
    @Digits(integer = 8, fraction = 2, message = "Amount can have at most 8 digits and 2 decimal places")
    private BigDecimal amount;

    @NotNull(message = "Bill date is required")
    private LocalDate billDate;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    public Long getDomainId() { return domainId; }
    public void setDomainId(Long domainId) { this.domainId = domainId; }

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
}
