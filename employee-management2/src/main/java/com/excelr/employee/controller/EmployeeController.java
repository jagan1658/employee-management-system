package com.excelr.employee.controller;

import com.excelr.employee.entity.Employee;
import com.excelr.employee.service.EmployeeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(
	    origins = {
	        "http://localhost:5173",
	        "http://localhost:5174",
	        "http://localhost:5175",
	        "http://localhost:5176"
	    }
	)
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(
            EmployeeService employeeService) {

        this.employeeService = employeeService;
    }

    // ==========================================
    // CREATE EMPLOYEE
    // ==========================================

    @PostMapping
    public ResponseEntity<Employee> createEmployee(
            @RequestBody Employee employee) {

        Employee createdEmployee =
                employeeService.createEmployee(employee);

        return new ResponseEntity<>(
                createdEmployee,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // GET ALL EMPLOYEES
    // ==========================================

    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {

        return ResponseEntity.ok(
                employeeService.getAllEmployees()
        );
    }

    // ==========================================
    // GET EMPLOYEE BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(
            @PathVariable Long id) {

        return employeeService.getEmployeeById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // ==========================================
    // GET ACTIVE EMPLOYEES
    // ==========================================

    @GetMapping("/active")
    public ResponseEntity<List<Employee>>
    getActiveEmployees() {

        return ResponseEntity.ok(
                employeeService.getActiveEmployees()
        );
    }

    // ==========================================
    // GET INACTIVE EMPLOYEES
    // ==========================================

    @GetMapping("/inactive")
    public ResponseEntity<List<Employee>>
    getInactiveEmployees() {

        return ResponseEntity.ok(
                employeeService.getInactiveEmployees()
        );
    }

    // ==========================================
    // GET EMPLOYEE BY EMPLOYEE CODE
    // ==========================================

    @GetMapping("/code/{employeeCode}")
    public ResponseEntity<Employee> getByEmployeeCode(
            @PathVariable String employeeCode) {

        return employeeService
                .getByEmployeeCode(employeeCode)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // ==========================================
    // GET EMPLOYEE BY USER ID
    // ==========================================

    @GetMapping("/user/{userId}")
    public ResponseEntity<Employee> getByUserId(
            @PathVariable Long userId) {

        return employeeService
                .getByUserId(userId)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // ==========================================
    // GET EMPLOYEES BY DEPARTMENT
    // ==========================================

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<Employee>>
    getEmployeesByDepartment(
            @PathVariable Long departmentId) {

        return ResponseEntity.ok(
                employeeService
                        .getEmployeesByDepartment(departmentId)
        );
    }

    // ==========================================
    // GET EMPLOYEES BY MANAGER
    // ==========================================

    @GetMapping("/manager/{managerId}")
    public ResponseEntity<List<Employee>>
    getEmployeesByManager(
            @PathVariable Long managerId) {

        return ResponseEntity.ok(
                employeeService
                        .getEmployeesByManager(managerId)
        );
    }

    // ==========================================
    // UPDATE EMPLOYEE
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable Long id,
            @RequestBody Employee employee) {

        return ResponseEntity.ok(
                employeeService.updateEmployee(
                        id,
                        employee
                )
        );
    }

    // ==========================================
    // ACTIVATE EMPLOYEE
    // ==========================================

    @PutMapping("/{id}/activate")
    public ResponseEntity<Employee> activateEmployee(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                employeeService.activateEmployee(id)
        );
    }

    // ==========================================
    // DEACTIVATE EMPLOYEE
    // ==========================================

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<Employee> deactivateEmployee(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                employeeService.deactivateEmployee(id)
        );
    }

    // ==========================================
    // DELETE EMPLOYEE
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(
            @PathVariable Long id) {

        employeeService.deleteEmployee(id);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // TOTAL EMPLOYEES
    // ==========================================

    @GetMapping("/count")
    public ResponseEntity<Long> getTotalEmployees() {

        return ResponseEntity.ok(
                employeeService.getTotalEmployees()
        );
    }

    // ==========================================
    // TOTAL ACTIVE EMPLOYEES
    // ==========================================

    @GetMapping("/count/active")
    public ResponseEntity<Long> getTotalActiveEmployees() {

        return ResponseEntity.ok(
                employeeService.getTotalActiveEmployees()
        );
    }
}