package com.excelr.employee.controller;

import com.excelr.employee.entity.Department;
import com.excelr.employee.service.DepartmentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(
        origins = {
                "http://localhost:5173",
                "http://localhost:5174"
        }
)
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(
            DepartmentService departmentService) {

        this.departmentService = departmentService;
    }

    // ==========================================
    // CREATE DEPARTMENT
    // ==========================================

    @PostMapping
    public ResponseEntity<Department> createDepartment(
            @RequestBody Department department) {

        Department createdDepartment =
                departmentService.createDepartment(department);

        return new ResponseEntity<>(
                createdDepartment,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // GET ALL DEPARTMENTS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<Department>> getAllDepartments() {

        return ResponseEntity.ok(
                departmentService.getAllDepartments()
        );
    }

    // ==========================================
    // GET DEPARTMENT BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<Department> getDepartmentById(
            @PathVariable Long id) {

        return departmentService.getDepartmentById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // ==========================================
    // GET ACTIVE DEPARTMENTS
    // ==========================================

    @GetMapping("/active")
    public ResponseEntity<List<Department>>
    getActiveDepartments() {

        return ResponseEntity.ok(
                departmentService.getActiveDepartments()
        );
    }

    // ==========================================
    // GET INACTIVE DEPARTMENTS
    // ==========================================

    @GetMapping("/inactive")
    public ResponseEntity<List<Department>>
    getInactiveDepartments() {

        return ResponseEntity.ok(
                departmentService.getInactiveDepartments()
        );
    }

    // ==========================================
    // UPDATE DEPARTMENT
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<Department> updateDepartment(
            @PathVariable Long id,
            @RequestBody Department department) {

        return ResponseEntity.ok(
                departmentService.updateDepartment(
                        id,
                        department
                )
        );
    }

    // ==========================================
    // ACTIVATE DEPARTMENT
    // ==========================================

    @PutMapping("/{id}/activate")
    public ResponseEntity<Department> activateDepartment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                departmentService.activateDepartment(id)
        );
    }

    // ==========================================
    // DEACTIVATE DEPARTMENT
    // ==========================================

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<Department> deactivateDepartment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                departmentService.deactivateDepartment(id)
        );
    }

    // ==========================================
    // DELETE DEPARTMENT
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable Long id) {

        departmentService.deleteDepartment(id);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // ACTIVE DEPARTMENT COUNT
    // ==========================================

    @GetMapping("/count")
    public ResponseEntity<Long> getDepartmentCount() {

        return ResponseEntity.ok(
                departmentService.getTotalActiveDepartments()
        );
    }
}