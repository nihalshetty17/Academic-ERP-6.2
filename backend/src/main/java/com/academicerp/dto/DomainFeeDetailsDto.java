package com.academicerp.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * A domain fee together with the fee row of every student it was added to.
 */
public class DomainFeeDetailsDto extends DomainFeeDto {

    private List<FeeDto> fees = new ArrayList<>();

    public List<FeeDto> getFees() { return fees; }
    public void setFees(List<FeeDto> fees) { this.fees = fees; }
}
