package com.hostel.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class HostelStudentDTO {

    private Integer studentId;

    @NotBlank(message = "Student name is required")
    @Size(max = 100, message = "Student name must be at most 100 characters")
    @Pattern(regexp = "^[A-Za-z]+( [A-Za-z]+)*$", message = "Student name can contain only letters (a-z, A-Z)")
    private String studentName;

    @NotBlank(message = "Room number is required")
    @Pattern(regexp = "^[A-Za-z]{0,2}-?[0-9]{1,4}$",
             message = "Room number format is invalid (example: A-101)")
    private String roomNumber;

    @NotNull(message = "Admission date is required")
    private LocalDate admissionDate;

    @NotNull(message = "Fees paid is required")
    @DecimalMin(value = "0.00", message = "Fees paid cannot be negative")
    @DecimalMax(value = "50000", message = "Fees paid cannot be more than 50000")
    private BigDecimal feesPaid;

    // calculated automatically by the server (TotalFees - FeesPaid); any value sent is ignored
    private BigDecimal pendingFees;

    // fixed total fee (from configuration) - returned for display, never taken from the request
    private BigDecimal totalFees;

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public LocalDate getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(LocalDate admissionDate) { this.admissionDate = admissionDate; }
    public BigDecimal getFeesPaid() { return feesPaid; }
    public void setFeesPaid(BigDecimal feesPaid) { this.feesPaid = feesPaid; }
    public BigDecimal getTotalFees() { return totalFees; }
    public void setTotalFees(BigDecimal totalFees) { this.totalFees = totalFees; }
    public BigDecimal getPendingFees() { return pendingFees; }
    public void setPendingFees(BigDecimal pendingFees) { this.pendingFees = pendingFees; }
}
