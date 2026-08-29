package com.excelr.employee.service;

import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.Payroll;
import com.excelr.employee.entity.PayrollStatus;
import com.excelr.employee.repository.EmployeeRepository;
import com.excelr.employee.repository.PayrollRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    public PayrollService(
            PayrollRepository payrollRepository,
            EmployeeRepository employeeRepository) {

        this.payrollRepository = payrollRepository;
        this.employeeRepository = employeeRepository;
    }

    // ==========================================
    // CREATE PAYROLL
    // ==========================================

    public Payroll createPayroll(
            Long employeeId,
            Payroll payroll) {

        Employee employee = getEmployee(employeeId);

        if (payroll.getPayPeriodStart() == null
                || payroll.getPayPeriodEnd() == null) {

            throw new RuntimeException(
                    "Pay period dates are required"
            );
        }

        if (payroll.getPayPeriodEnd()
                .isBefore(payroll.getPayPeriodStart())) {

            throw new RuntimeException(
                    "Pay period end date cannot be before start date"
            );
        }

        if (payrollRepository
                .existsByEmployeeIdAndPayPeriodStartAndPayPeriodEnd(
                        employeeId,
                        payroll.getPayPeriodStart(),
                        payroll.getPayPeriodEnd())) {

            throw new RuntimeException(
                    "Payroll already exists for this pay period"
            );
        }

        payroll.setEmployee(employee);

        calculateNetSalary(payroll);

        if (payroll.getStatus() == null) {
            payroll.setStatus(PayrollStatus.PENDING);
        }

        return payrollRepository.save(payroll);
    }

    // ==========================================
    // CALCULATE NET SALARY
    // ==========================================

    private void calculateNetSalary(Payroll payroll) {

        BigDecimal basicSalary = defaultZero(
                payroll.getBasicSalary()
        );

        BigDecimal allowances = defaultZero(
                payroll.getAllowances()
        );

        BigDecimal bonus = defaultZero(
                payroll.getBonus()
        );

        BigDecimal deductions = defaultZero(
                payroll.getDeductions()
        );

        BigDecimal tax = defaultZero(
                payroll.getTax()
        );

        BigDecimal netSalary = basicSalary
                .add(allowances)
                .add(bonus)
                .subtract(deductions)
                .subtract(tax);

        if (netSalary.compareTo(BigDecimal.ZERO) < 0) {
            netSalary = BigDecimal.ZERO;
        }

        payroll.setNetSalary(netSalary);
    }

    // ==========================================
    // GET PAYROLL BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public Payroll getPayrollById(Long id) {

        return payrollRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Payroll not found with id: " + id
                        )
                );
    }

    // ==========================================
    // GET ALL PAYROLL
    // ==========================================

    @Transactional(readOnly = true)
    public List<Payroll> getAllPayroll() {

        return payrollRepository.findAll();
    }

    // ==========================================
    // GET EMPLOYEE PAYROLL HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<Payroll> getEmployeePayroll(
            Long employeeId) {

        return payrollRepository
                .findByEmployeeIdOrderByPayPeriodStartDesc(
                        employeeId
                );
    }

    // ==========================================
    // GET PENDING PAYROLL
    // ==========================================

    @Transactional(readOnly = true)
    public List<Payroll> getPendingPayroll() {

        return payrollRepository
                .findByStatusOrderByPayPeriodStartDesc(
                        PayrollStatus.PENDING
                );
    }

    // ==========================================
    // GET PAID PAYROLL
    // ==========================================

    @Transactional(readOnly = true)
    public List<Payroll> getPaidPayroll() {

        return payrollRepository
                .findByStatusOrderByPayPeriodStartDesc(
                        PayrollStatus.PAID
                );
    }

    // ==========================================
    // UPDATE PAYROLL
    // ==========================================

    public Payroll updatePayroll(
            Long payrollId,
            Payroll updatedPayroll) {

        Payroll payroll = getPayrollById(payrollId);

        if (payroll.getStatus() == PayrollStatus.PAID) {

            throw new RuntimeException(
                    "Paid payroll cannot be modified"
            );
        }

        payroll.setBasicSalary(
                updatedPayroll.getBasicSalary()
        );

        payroll.setAllowances(
                updatedPayroll.getAllowances()
        );

        payroll.setBonus(
                updatedPayroll.getBonus()
        );

        payroll.setDeductions(
                updatedPayroll.getDeductions()
        );

        payroll.setTax(
                updatedPayroll.getTax()
        );

        payroll.setNotes(
                updatedPayroll.getNotes()
        );

        payroll.setPayPeriodStart(
                updatedPayroll.getPayPeriodStart()
        );

        payroll.setPayPeriodEnd(
                updatedPayroll.getPayPeriodEnd()
        );

        calculateNetSalary(payroll);

        return payrollRepository.save(payroll);
    }

    // ==========================================
    // MARK PAYROLL AS PAID
    // ==========================================

    public Payroll markAsPaid(Long payrollId) {

        Payroll payroll = getPayrollById(payrollId);

        if (payroll.getStatus() == PayrollStatus.PAID) {

            throw new RuntimeException(
                    "Payroll is already marked as paid"
            );
        }

        payroll.setStatus(PayrollStatus.PAID);
        payroll.setPaymentDate(LocalDate.now());

        return payrollRepository.save(payroll);
    }

    // ==========================================
    // MARK PAYROLL AS PENDING
    // ==========================================

    public Payroll markAsPending(Long payrollId) {

        Payroll payroll = getPayrollById(payrollId);

        payroll.setStatus(PayrollStatus.PENDING);
        payroll.setPaymentDate(null);

        return payrollRepository.save(payroll);
    }

    // ==========================================
    // DELETE PAYROLL
    // ==========================================

    public void deletePayroll(Long payrollId) {

        Payroll payroll = getPayrollById(payrollId);

        if (payroll.getStatus() == PayrollStatus.PAID) {

            throw new RuntimeException(
                    "Paid payroll cannot be deleted"
            );
        }

        payrollRepository.delete(payroll);
    }

    // ==========================================
    // TOTAL PAYROLL RECORDS
    // ==========================================

    @Transactional(readOnly = true)
    public long getTotalPayrollRecords() {

        return payrollRepository.count();
    }

    // ==========================================
    // TOTAL PENDING PAYROLL
    // ==========================================

    @Transactional(readOnly = true)
    public long getPendingPayrollCount() {

        return payrollRepository
                .countByStatus(PayrollStatus.PENDING);
    }

    // ==========================================
    // TOTAL PAID PAYROLL
    // ==========================================

    @Transactional(readOnly = true)
    public long getPaidPayrollCount() {

        return payrollRepository
                .countByStatus(PayrollStatus.PAID);
    }

    // ==========================================
    // INTERNAL EMPLOYEE LOOKUP
    // ==========================================

    private Employee getEmployee(Long employeeId) {

        return employeeRepository.findById(employeeId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Employee not found with id: "
                                        + employeeId
                        )
                );
    }

    // ==========================================
    // NULL-SAFE BIG DECIMAL
    // ==========================================

    private BigDecimal defaultZero(BigDecimal value) {

        return value == null
                ? BigDecimal.ZERO
                : value;
    }
}