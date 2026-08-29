package com.excelr.employee.service;

import com.excelr.employee.entity.Attendance;
import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.LeaveRequest;
import com.excelr.employee.entity.Payroll;
import com.excelr.employee.entity.ReportDTO;
import com.excelr.employee.repository.AttendanceRepository;
import com.excelr.employee.repository.EmployeeRepository;
import com.excelr.employee.repository.LeaveRequestRepository;
import com.excelr.employee.repository.PayrollRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;

    public ReportService(
            EmployeeRepository employeeRepository,
            AttendanceRepository attendanceRepository,
            LeaveRequestRepository leaveRequestRepository,
            PayrollRepository payrollRepository) {

        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.payrollRepository = payrollRepository;
    }

    // =====================================================
    // GENERATE COMPLETE REPORT
    // =====================================================

    public ReportDTO generateReport() {

        // -------------------------------------------------
        // LOAD EXISTING DATA
        // -------------------------------------------------

        List<Employee> employees =
                employeeRepository.findAll();

        List<Attendance> attendance =
                attendanceRepository.findAll();

        List<LeaveRequest> leaves =
                leaveRequestRepository.findAll();

        List<Payroll> payroll =
                payrollRepository.findAll();

        // -------------------------------------------------
        // EMPLOYEE SUMMARY
        // -------------------------------------------------

        long totalEmployees =
                employees.size();

        long activeEmployees =
                employees.stream()
                        .filter(this::isEmployeeActive)
                        .count();

        long inactiveEmployees =
                totalEmployees - activeEmployees;

        // -------------------------------------------------
        // ATTENDANCE SUMMARY
        // -------------------------------------------------

        long totalAttendanceRecords =
                attendance.size();

        long presentDays =
                attendance.stream()
                        .filter(a -> a.getStatus() != null)
                        .filter(a -> "PRESENT".equals(
                                a.getStatus().name()))
                        .count();

        long absentDays =
                attendance.stream()
                        .filter(a -> a.getStatus() != null)
                        .filter(a -> "ABSENT".equals(
                                a.getStatus().name()))
                        .count();

        long lateDays =
                attendance.stream()
                        .filter(a -> a.getStatus() != null)
                        .filter(a -> "LATE".equals(
                                a.getStatus().name()))
                        .count();

        long halfDays =
                attendance.stream()
                        .filter(a -> a.getStatus() != null)
                        .filter(a -> "HALF_DAY".equals(
                                a.getStatus().name()))
                        .count();

        long onLeaveDays =
                attendance.stream()
                        .filter(a -> a.getStatus() != null)
                        .filter(a -> "ON_LEAVE".equals(
                                a.getStatus().name()))
                        .count();

        // -------------------------------------------------
        // LEAVE SUMMARY
        // -------------------------------------------------

        long totalLeaveRequests =
                leaves.size();

        long pendingLeaves =
                leaves.stream()
                        .filter(l -> hasStatus(l, "PENDING"))
                        .count();

        long approvedLeaves =
                leaves.stream()
                        .filter(l -> hasStatus(l, "APPROVED"))
                        .count();

        long rejectedLeaves =
                leaves.stream()
                        .filter(l -> hasStatus(l, "REJECTED"))
                        .count();

        // -------------------------------------------------
        // PAYROLL SUMMARY
        // -------------------------------------------------

        long totalPayrollRecords =
                payroll.size();

        long paidPayrolls =
                payroll.stream()
                        .filter(p -> hasStatus(p, "PAID"))
                        .count();

        long pendingPayrolls =
                payroll.stream()
                        .filter(p -> hasStatus(p, "PENDING"))
                        .count();

        BigDecimal totalBasicSalary =
                payroll.stream()
                        .map(Payroll::getBasicSalary)
                        .filter(Objects::nonNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalAllowances =
                payroll.stream()
                        .map(Payroll::getAllowances)
                        .filter(Objects::nonNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalDeductions =
                payroll.stream()
                        .map(Payroll::getDeductions)
                        .filter(Objects::nonNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalTax =
                payroll.stream()
                        .map(Payroll::getTax)
                        .filter(Objects::nonNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalNetSalary =
                payroll.stream()
                        .map(Payroll::getNetSalary)
                        .filter(Objects::nonNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        // -------------------------------------------------
        // BUILD REPORT
        // -------------------------------------------------

        return ReportDTO.builder()

                // Employee summary
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .inactiveEmployees(inactiveEmployees)

                // Attendance summary
                .totalAttendanceRecords(totalAttendanceRecords)
                .presentDays(presentDays)
                .absentDays(absentDays)
                .lateDays(lateDays)
                .halfDays(halfDays)
                .onLeaveDays(onLeaveDays)

                // Leave summary
                .totalLeaveRequests(totalLeaveRequests)
                .pendingLeaves(pendingLeaves)
                .approvedLeaves(approvedLeaves)
                .rejectedLeaves(rejectedLeaves)

                // Payroll summary
                .totalPayrollRecords(totalPayrollRecords)
                .paidPayrolls(paidPayrolls)
                .pendingPayrolls(pendingPayrolls)
                .totalBasicSalary(totalBasicSalary)
                .totalAllowances(totalAllowances)
                .totalDeductions(totalDeductions)
                .totalTax(totalTax)
                .totalNetSalary(totalNetSalary)

                // Detailed reports
                .employees(buildEmployeeReports(employees))
                .attendance(buildAttendanceReports(attendance))
                .leaves(buildLeaveReports(leaves))
                .payroll(buildPayrollReports(payroll))

                .build();
    }

    // =====================================================
    // EMPLOYEE REPORT
    // =====================================================

    private List<ReportDTO.EmployeeReport> buildEmployeeReports(
            List<Employee> employees) {

        if (employees == null || employees.isEmpty()) {
            return Collections.emptyList();
        }

        return employees.stream()
                .map(employee ->
                        ReportDTO.EmployeeReport.builder()

                                .id(employee.getId())

                                .employeeCode(
                                        employee.getEmployeeCode()
                                )

                                .firstName(
                                        getUserFirstName(employee)
                                )

                                .lastName(
                                        getUserLastName(employee)
                                )

                                .email(
                                        getUserEmail(employee)
                                )

                                .department(
                                        getDepartmentName(employee)
                                )

                                .designation(
                                        employee.getDesignation()
                                )

                                .active(
                                        employee.getActive()
                                )

                                .joiningDate(
                                        employee.getJoiningDate()
                                )

                                .salary(
                                        employee.getSalary()
                                )

                                .build()
                )
                .collect(Collectors.toList());
    }

    // =====================================================
    // ATTENDANCE REPORT
    // =====================================================

    private List<ReportDTO.AttendanceReport> buildAttendanceReports(
            List<Attendance> attendance) {

        if (attendance == null || attendance.isEmpty()) {
            return Collections.emptyList();
        }

        return attendance.stream()
                .map(record -> {

                    Employee employee =
                            record.getEmployee();

                    return ReportDTO.AttendanceReport.builder()

                            .id(record.getId())

                            .employeeId(
                                    employee != null
                                            ? employee.getId()
                                            : null
                            )

                            .employeeCode(
                                    employee != null
                                            ? employee.getEmployeeCode()
                                            : null
                            )

                            .employeeName(
                                    getEmployeeName(employee)
                            )

                            .attendanceDate(
                                    record.getAttendanceDate()
                            )

                            .clockIn(
                                    record.getClockIn()
                            )

                            .clockOut(
                                    record.getClockOut()
                            )

                            .status(
                                    record.getStatus() != null
                                            ? record.getStatus().name()
                                            : null
                            )

                            .manuallyUpdated(
                                    record.getManuallyUpdated()
                            )

                            .remarks(
                                    record.getRemarks()
                            )

                            .build();
                })
                .collect(Collectors.toList());
    }

    // =====================================================
    // LEAVE REPORT
    // =====================================================

    private List<ReportDTO.LeaveReport> buildLeaveReports(
            List<LeaveRequest> leaves) {

        if (leaves == null || leaves.isEmpty()) {
            return Collections.emptyList();
        }

        return leaves.stream()
                .map(leave -> {

                    Employee employee =
                            leave.getEmployee();

                    return ReportDTO.LeaveReport.builder()

                            .id(leave.getId())

                            .employeeId(
                                    employee != null
                                            ? employee.getId()
                                            : null
                            )

                            .employeeCode(
                                    employee != null
                                            ? employee.getEmployeeCode()
                                            : null
                            )

                            .employeeName(
                                    getEmployeeName(employee)
                            )

                            .leaveType(
                                    leave.getLeaveType() != null
                                            ? leave.getLeaveType().name()
                                            : null
                            )

                            .startDate(
                                    leave.getStartDate()
                            )

                            .endDate(
                                    leave.getEndDate()
                            )

                            .reason(
                                    leave.getReason()
                            )

                            .status(
                                    leave.getStatus() != null
                                            ? leave.getStatus().name()
                                            : null
                            )

                            .createdAt(
                                    leave.getCreatedAt()
                            )

                            .reviewedAt(
                                    leave.getReviewedAt()
                            )

                            .reviewComment(
                                    leave.getReviewComment()
                            )

                            .build();
                })
                .collect(Collectors.toList());
    }

    // =====================================================
    // PAYROLL REPORT
    // =====================================================

    private List<ReportDTO.PayrollReport> buildPayrollReports(
            List<Payroll> payroll) {

        if (payroll == null || payroll.isEmpty()) {
            return Collections.emptyList();
        }

        return payroll.stream()
                .map(record -> {

                    Employee employee =
                            record.getEmployee();

                    return ReportDTO.PayrollReport.builder()

                            .id(record.getId())

                            .employeeId(
                                    employee != null
                                            ? employee.getId()
                                            : null
                            )

                            .employeeCode(
                                    employee != null
                                            ? employee.getEmployeeCode()
                                            : null
                            )

                            .employeeName(
                                    getEmployeeName(employee)
                            )

                            .payPeriodStart(
                                    record.getPayPeriodStart()
                            )

                            .payPeriodEnd(
                                    record.getPayPeriodEnd()
                            )

                            .basicSalary(
                                    record.getBasicSalary()
                            )

                            .allowances(
                                    record.getAllowances()
                            )

                            .bonus(
                                    record.getBonus()
                            )

                            .deductions(
                                    record.getDeductions()
                            )

                            .tax(
                                    record.getTax()
                            )

                            .netSalary(
                                    record.getNetSalary()
                            )

                            .paymentDate(
                                    record.getPaymentDate()
                            )

                            .status(
                                    record.getStatus() != null
                                            ? record.getStatus().name()
                                            : null
                            )

                            .notes(
                                    record.getNotes()
                            )

                            .build();
                })
                .collect(Collectors.toList());
    }

    // =====================================================
    // EMPLOYEE ACTIVE CHECK
    // =====================================================

    private boolean isEmployeeActive(
            Employee employee) {

        return employee != null
                && Boolean.TRUE.equals(
                        employee.getActive()
                );
    }

    // =====================================================
    // EMPLOYEE NAME
    // =====================================================

    private String getEmployeeName(
            Employee employee) {

        if (employee == null) {
            return "-";
        }

        String firstName =
                getUserFirstName(employee);

        String lastName =
                getUserLastName(employee);

        String fullName =
                ((firstName != null ? firstName : "")
                        + " "
                        + (lastName != null ? lastName : ""))
                        .trim();

        if (!fullName.isEmpty()) {
            return fullName;
        }

        return employee.getEmployeeCode() != null
                ? employee.getEmployeeCode()
                : "-";
    }

    // =====================================================
    // USER FIRST NAME
    // =====================================================

    private String getUserFirstName(
            Employee employee) {

        if (employee == null
                || employee.getUser() == null) {
            return null;
        }

        return employee.getUser().getFirstName();
    }

    // =====================================================
    // USER LAST NAME
    // =====================================================

    private String getUserLastName(
            Employee employee) {

        if (employee == null
                || employee.getUser() == null) {
            return null;
        }

        return employee.getUser().getLastName();
    }

    // =====================================================
    // USER EMAIL
    // =====================================================

    private String getUserEmail(
            Employee employee) {

        if (employee == null
                || employee.getUser() == null) {
            return null;
        }

        return employee.getUser().getEmail();
    }

    // =====================================================
    // DEPARTMENT NAME
    // =====================================================

    private String getDepartmentName(
            Employee employee) {

        if (employee == null
                || employee.getDepartment() == null) {
            return null;
        }

        return employee.getDepartment().getName();
    }

    // =====================================================
    // GENERIC STATUS CHECK
    // =====================================================

    private boolean hasStatus(
            LeaveRequest leave,
            String expectedStatus) {

        return leave != null
                && leave.getStatus() != null
                && expectedStatus.equals(
                        leave.getStatus().name()
                );
    }

    private boolean hasStatus(
            Payroll payroll,
            String expectedStatus) {

        return payroll != null
                && payroll.getStatus() != null
                && expectedStatus.equals(
                        payroll.getStatus().name()
                );
    }
}