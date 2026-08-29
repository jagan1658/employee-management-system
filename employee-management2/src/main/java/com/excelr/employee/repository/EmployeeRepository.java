package com.excelr.employee.repository;

import com.excelr.employee.entity.Department;
import com.excelr.employee.entity.Employee;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Find employee using employee code
    Optional<Employee> findByEmployeeCode(String employeeCode);

    // Check whether employee code already exists
    boolean existsByEmployeeCode(String employeeCode);

    // Find employee using linked user account
    Optional<Employee> findByUserId(Long userId);

    // Find all employees in a department
    List<Employee> findByDepartment(Department department);

    // Find all employees belonging to a department ID
    List<Employee> findByDepartmentId(Long departmentId);

    // Find all employees managed by a particular manager
    List<Employee> findByManagerId(Long managerId);

    // Find active employees
    List<Employee> findByActiveTrue();

    // Find inactive employees
    List<Employee> findByActiveFalse();

    // Count active employees
    long countByActiveTrue();

    // Count employees in a department
    long countByDepartmentId(Long departmentId);
}