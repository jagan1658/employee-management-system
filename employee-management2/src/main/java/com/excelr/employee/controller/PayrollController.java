package com.excelr.employee.controller;

import com.excelr.employee.entity.Payroll;
import com.excelr.employee.service.PayrollService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payroll")
@CrossOrigin(
	    origins = {
	        "http://localhost:5173",
	        "http://localhost:5174",
	        "http://localhost:5175",
	        "http://localhost:5176"
	    }
	)
public class PayrollController {

    private final PayrollService payrollService;

    public PayrollController(PayrollService payrollService) {
        this.payrollService = payrollService;
    }

    // ==========================================
    // CREATE PAYROLL
    // ==========================================

    @PostMapping("/employee/{employeeId}")
    public ResponseEntity<Payroll> createPayroll(
            @PathVariable Long employeeId,
            @RequestBody Payroll payroll) {

        Payroll createdPayroll =
                payrollService.createPayroll(
                        employeeId,
                        payroll
                );

        return new ResponseEntity<>(
                createdPayroll,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // GET ALL PAYROLL
    // ==========================================

    @GetMapping
    public ResponseEntity<List<Payroll>> getAllPayroll() {

        return ResponseEntity.ok(
                payrollService.getAllPayroll()
        );
    }

    // ==========================================
    // GET PAYROLL BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<Payroll> getPayrollById(
            @PathVariable Long id) {

        try {

            return ResponseEntity.ok(
                    payrollService.getPayrollById(id)
            );

        } catch (RuntimeException e) {

            return ResponseEntity.notFound().build();
        }
    }

    // ==========================================
    // GET EMPLOYEE PAYROLL HISTORY
    // ==========================================

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Payroll>> getEmployeePayroll(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                payrollService.getEmployeePayroll(employeeId)
        );
    }

    // ==========================================
    // GET PENDING PAYROLL
    // ==========================================

    @GetMapping("/pending")
    public ResponseEntity<List<Payroll>> getPendingPayroll() {

        return ResponseEntity.ok(
                payrollService.getPendingPayroll()
        );
    }

    // ==========================================
    // GET PAID PAYROLL
    // ==========================================

    @GetMapping("/paid")
    public ResponseEntity<List<Payroll>> getPaidPayroll() {

        return ResponseEntity.ok(
                payrollService.getPaidPayroll()
        );
    }

    // ==========================================
    // UPDATE PAYROLL
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<Payroll> updatePayroll(
            @PathVariable Long id,
            @RequestBody Payroll payroll) {

        return ResponseEntity.ok(
                payrollService.updatePayroll(
                        id,
                        payroll
                )
        );
    }

    // ==========================================
    // MARK PAYROLL AS PAID
    // ==========================================

    @PutMapping("/{id}/paid")
    public ResponseEntity<Payroll> markAsPaid(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                payrollService.markAsPaid(id)
        );
    }

    // ==========================================
    // MARK PAYROLL AS PENDING
    // ==========================================

    @PutMapping("/{id}/pending")
    public ResponseEntity<Payroll> markAsPending(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                payrollService.markAsPending(id)
        );
    }

    // ==========================================
    // DELETE PAYROLL
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePayroll(
            @PathVariable Long id) {

        payrollService.deletePayroll(id);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // TOTAL PAYROLL RECORDS
    // ==========================================

    @GetMapping("/count")
    public ResponseEntity<Long> getTotalPayrollRecords() {

        return ResponseEntity.ok(
                payrollService.getTotalPayrollRecords()
        );
    }

    // ==========================================
    // PENDING PAYROLL COUNT
    // ==========================================

    @GetMapping("/count/pending")
    public ResponseEntity<Long> getPendingPayrollCount() {

        return ResponseEntity.ok(
                payrollService.getPendingPayrollCount()
        );
    }

    // ==========================================
    // PAID PAYROLL COUNT
    // ==========================================

    @GetMapping("/count/paid")
    public ResponseEntity<Long> getPaidPayrollCount() {

        return ResponseEntity.ok(
                payrollService.getPaidPayrollCount()
        );
    }
}