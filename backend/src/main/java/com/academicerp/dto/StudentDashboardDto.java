package com.academicerp.dto;

import java.math.BigDecimal;

/**
 * Data for the Student Dashboard cards (GET /api/student/dashboard).
 */
public class StudentDashboardDto {

    private StudentProfileDto profile;
    private BigDecimal totalFees;
    private BigDecimal totalPaid;
    private BigDecimal outstandingAmount;
    private int feeCount;
    private int paidCount;
    private int pendingCount;
    private int overdueCount;

    public StudentProfileDto getProfile() { return profile; }
    public void setProfile(StudentProfileDto profile) { this.profile = profile; }

    public BigDecimal getTotalFees() { return totalFees; }
    public void setTotalFees(BigDecimal totalFees) { this.totalFees = totalFees; }

    public BigDecimal getTotalPaid() { return totalPaid; }
    public void setTotalPaid(BigDecimal totalPaid) { this.totalPaid = totalPaid; }

    public BigDecimal getOutstandingAmount() { return outstandingAmount; }
    public void setOutstandingAmount(BigDecimal outstandingAmount) { this.outstandingAmount = outstandingAmount; }

    public int getFeeCount() { return feeCount; }
    public void setFeeCount(int feeCount) { this.feeCount = feeCount; }

    public int getPaidCount() { return paidCount; }
    public void setPaidCount(int paidCount) { this.paidCount = paidCount; }

    public int getPendingCount() { return pendingCount; }
    public void setPendingCount(int pendingCount) { this.pendingCount = pendingCount; }

    public int getOverdueCount() { return overdueCount; }
    public void setOverdueCount(int overdueCount) { this.overdueCount = overdueCount; }
}
