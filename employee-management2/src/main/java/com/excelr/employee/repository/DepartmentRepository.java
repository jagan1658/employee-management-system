package com.excelr.employee.repository;

import com.excelr.employee.entity.Department;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    // Find department by name
    Optional<Department> findByName(String name);

    // Check whether department name already exists
    boolean existsByName(String name);

    // Find all active departments
    List<Department> findByActiveTrue();

    // Find all inactive departments
    List<Department> findByActiveFalse();

    // Count active departments
    long countByActiveTrue();
}