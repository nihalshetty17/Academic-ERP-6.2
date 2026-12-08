package com.academicerp.dto;

import java.math.BigDecimal;

/**
 * Data for the Admin (Accounts) Dashboard cards.
 */
public class AdminDashboardDto {

    private int totalStudents;
    private int totalDomains;
    private int totalFeeRecords;
    private int domainFeeCount;
    private BigDecimal totalBilled;
    private BigDecimal totalCollected;
    private BigDecimal totalOutstanding;
    private int paidFees;
    private int partiallyPaidFees;
    private int pendingFees;
    private int overdueFees;

    public int getTotalStudents() { return totalStudents; }
    public void setTotalStudents(int totalStudents) { this.totalStudents = totalStudents; }

    public int getTotalDomains() { return totalDomains; }
    public void setTotalDomains(int totalDomains) { this.totalDomains = totalDomains; }

    public int getTotalFeeRecords() { return totalFeeRecords; }
    public void setTotalFeeRecords(int totalFeeRecords) { this.totalFeeRecords = totalFeeRecords; }

    public int getDomainFeeCount() { return domainFeeCount; }
    public void setDomainFeeCount(int domainFeeCount) { this.domainFeeCount = domainFeeCount; }

    public BigDecimal getTotalBilled() { return totalBilled; }
    public void setTotalBilled(BigDecimal totalBilled) { this.totalBilled = totalBilled; }

    public BigDecimal getTotalCollected() { return totalCollected; }
    public void setTotalCollected(BigDecimal totalCollected) { this.totalCollected = totalCollected; }

    public BigDecimal getTotalOutstanding() { return totalOutstanding; }
    public void setTotalOutstanding(BigDecimal totalOutstanding) { this.totalOutstanding = totalOutstanding; }

    public int getPaidFees() { return paidFees; }
    public void setPaidFees(int paidFees) { this.paidFees = paidFees; }

    public int getPartiallyPaidFees() { return partiallyPaidFees; }
    public void setPartiallyPaidFees(int partiallyPaidFees) { this.partiallyPaidFees = partiallyPaidFees; }

    public int getPendingFees() { return pendingFees; }
    public void setPendingFees(int pendingFees) { this.pendingFees = pendingFees; }

    public int getOverdueFees() { return overdueFees; }
    public void setOverdueFees(int overdueFees) { this.overdueFees = overdueFees; }
}
