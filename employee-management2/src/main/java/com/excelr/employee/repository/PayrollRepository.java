package com.excelr.employee.repository;

import com.excelr.employee.entity.Payroll;
import com.excelr.employee.entity.PayrollStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface PayrollRepository extends JpaRepository<Payroll, Long> {

    // Check whether payroll already exists
    // for the employee and given pay period
    boolean existsByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(
            Long employeeId,
            LocalDate payPeriodStart,
            LocalDate payPeriodEnd
    );

    // Get all payroll records of an employee
    List<Payroll> findByEmployeeIdOrderByPayPeriodStartDesc(
            Long employeeId
    );

    // Get payroll records by status
    List<Payroll> findByStatusOrderByPayPeriodStartDesc(
            PayrollStatus status
    );

    // Count payroll records by status
    long countByStatus(PayrollStatus status);

    // Get payroll records for an employee by status
    List<Payroll> findByEmployeeIdAndStatus(
            Long employeeId,
            PayrollStatus status
    );

    // Find payroll for an employee and specific pay period
    Payroll findByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(
            Long employeeId,
            LocalDate payPeriodStart,
            LocalDate payPeriodEnd
    );
}