
package com.excelr.employee.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportDTO {

    // =====================================================
    // SUMMARY
    // =====================================================

    private long totalEmployees;
    private long activeEmployees;
    private long inactiveEmployees;

    private long totalAttendanceRecords;
    private long presentDays;
    private long absentDays;
    private long lateDays;
    private long halfDays;
    private long onLeaveDays;

    private long totalLeaveRequests;
    private long pendingLeaves;
    private long approvedLeaves;
    private long rejectedLeaves;

    private long totalPayrollRecords;
    private long paidPayrolls;
    private long pendingPayrolls;

    private BigDecimal totalBasicSalary;
    private BigDecimal totalAllowances;
    private BigDecimal totalDeductions;
    private BigDecimal totalTax;
    private BigDecimal totalNetSalary;

    // =====================================================
    // EMPLOYEE REPORT
    // =====================================================

    private List<EmployeeReport> employees;

    // =====================================================
    // ATTENDANCE REPORT
    // =====================================================

    private List<AttendanceReport> attendance;

    // =====================================================
    // LEAVE REPORT
    // =====================================================

    private List<LeaveReport> leaves;

    // =====================================================
    // PAYROLL REPORT
    // =====================================================

    private List<PayrollReport> payroll;


    // =====================================================
    // EMPLOYEE REPORT DTO
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EmployeeReport {

        private Long id;

        private String employeeCode;

        private String firstName;

        private String lastName;

        private String email;

        private String department;

        private String designation;

        private Boolean active;

        private LocalDate joiningDate;

        private BigDecimal salary;
    }


    // =====================================================
    // ATTENDANCE REPORT DTO
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AttendanceReport {

        private Long id;

        private Long employeeId;

        private String employeeCode;

        private String employeeName;

        private LocalDate attendanceDate;

        private LocalTime clockIn;

        private LocalTime clockOut;

        private String status;

        private Boolean manuallyUpdated;

        private String remarks;
    }


    // =====================================================
    // LEAVE REPORT DTO
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LeaveReport {

        private Long id;

        private Long employeeId;

        private String employeeCode;

        private String employeeName;

        private String leaveType;

        private LocalDate startDate;

        private LocalDate endDate;

        private String reason;

        private String status;

        private LocalDateTime createdAt;

        private LocalDateTime reviewedAt;

        private String reviewComment;
    }


    // =====================================================
    // PAYROLL REPORT DTO
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PayrollReport {

        private Long id;

        private Long employeeId;

        private String employeeCode;

        private String employeeName;

        private LocalDate payPeriodStart;

        private LocalDate payPeriodEnd;

        private BigDecimal basicSalary;

        private BigDecimal allowances;

        private BigDecimal bonus;

        private BigDecimal deductions;

        private BigDecimal tax;

        private BigDecimal netSalary;

        private LocalDate paymentDate;

        private String status;

        private String notes;
    }
}