package com.academicerp.dto;

/**
 * A domain for drop-downs, with the number of students in it.
 */
public class DomainDto {

    private Long domainId;
    private String code;
    private String name;
    private long studentCount;

    public Long getDomainId() { return domainId; }
    public void setDomainId(Long domainId) { this.domainId = domainId; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public long getStudentCount() { return studentCount; }
    public void setStudentCount(long studentCount) { this.studentCount = studentCount; }
}
