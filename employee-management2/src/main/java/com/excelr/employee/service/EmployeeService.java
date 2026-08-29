package com.excelr.employee.service;

import com.excelr.employee.entity.Department;
import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.User;
import com.excelr.employee.repository.DepartmentRepository;
import com.excelr.employee.repository.EmployeeRepository;
import com.excelr.employee.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository) {

        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
    }

    // ==========================================
    // CREATE EMPLOYEE
    // ==========================================

    public Employee createEmployee(Employee employee) {

        if (employeeRepository.existsByEmployeeCode(
                employee.getEmployeeCode())) {

            throw new RuntimeException(
                    "Employee code already exists"
            );
        }

        if (employee.getUser() == null
                || employee.getUser().getId() == null) {

            throw new RuntimeException(
                    "User account is required"
            );
        }

        User user = userRepository.findById(
                employee.getUser().getId()
        ).orElseThrow(
                () -> new RuntimeException(
                        "User not found"
                )
        );

        employee.setUser(user);

        // Department
        if (employee.getDepartment() != null
                && employee.getDepartment().getId() != null) {

            Department department = departmentRepository.findById(
                    employee.getDepartment().getId()
            ).orElseThrow(
                    () -> new RuntimeException(
                            "Department not found"
                    )
            );

            employee.setDepartment(department);
        }

        // Manager
        if (employee.getManager() != null
                && employee.getManager().getId() != null) {

            Employee manager = employeeRepository.findById(
                    employee.getManager().getId()
            ).orElseThrow(
                    () -> new RuntimeException(
                            "Manager not found"
                    )
            );

            employee.setManager(manager);
        }

        return employeeRepository.save(employee);
    }

    // ==========================================
    // GET EMPLOYEE BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public Optional<Employee> getEmployeeById(Long id) {

        return employeeRepository.findById(id);
    }

    // ==========================================
    // GET EMPLOYEE OR THROW ERROR
    // ==========================================

    private Employee getEmployeeOrThrow(Long id) {

        return employeeRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Employee not found with id: " + id
                        )
                );
    }

    // ==========================================
    // GET ALL EMPLOYEES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Employee> getAllEmployees() {

        return employeeRepository.findAll();
    }

    // ==========================================
    // GET ACTIVE EMPLOYEES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Employee> getActiveEmployees() {

        return employeeRepository.findByActiveTrue();
    }

    // ==========================================
    // GET INACTIVE EMPLOYEES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Employee> getInactiveEmployees() {

        return employeeRepository.findByActiveFalse();
    }

    // ==========================================
    // FIND BY EMPLOYEE CODE
    // ==========================================

    @Transactional(readOnly = true)
    public Optional<Employee> getByEmployeeCode(
            String employeeCode) {

        return employeeRepository.findByEmployeeCode(
                employeeCode
        );
    }

    // ==========================================
    // FIND BY USER ID
    // ==========================================

    @Transactional(readOnly = true)
    public Optional<Employee> getByUserId(Long userId) {

        return employeeRepository.findByUserId(userId);
    }

    // ==========================================
    // FIND BY DEPARTMENT
    // ==========================================

    @Transactional(readOnly = true)
    public List<Employee> getEmployeesByDepartment(
            Long departmentId) {

        return employeeRepository.findByDepartmentId(
                departmentId
        );
    }

    // ==========================================
    // FIND EMPLOYEES BY MANAGER
    // ==========================================

    @Transactional(readOnly = true)
    public List<Employee> getEmployeesByManager(
            Long managerId) {

        return employeeRepository.findByManagerId(
                managerId
        );
    }

    // ==========================================
    // UPDATE EMPLOYEE
    // ==========================================

    public Employee updateEmployee(
            Long id,
            Employee updatedEmployee) {

        Employee employee = getEmployeeOrThrow(id);

        // Employee code
        if (!employee.getEmployeeCode().equals(
                updatedEmployee.getEmployeeCode())) {

            if (employeeRepository.existsByEmployeeCode(
                    updatedEmployee.getEmployeeCode())) {

                throw new RuntimeException(
                        "Employee code already exists"
                );
            }

            employee.setEmployeeCode(
                    updatedEmployee.getEmployeeCode()
            );
        }

        employee.setPhone(
                updatedEmployee.getPhone()
        );

        employee.setAddress(
                updatedEmployee.getAddress()
        );

        employee.setDesignation(
                updatedEmployee.getDesignation()
        );

        employee.setDateOfBirth(
                updatedEmployee.getDateOfBirth()
        );

        employee.setJoiningDate(
                updatedEmployee.getJoiningDate()
        );

        employee.setEmergencyContactName(
                updatedEmployee.getEmergencyContactName()
        );

        employee.setEmergencyContactPhone(
                updatedEmployee.getEmergencyContactPhone()
        );

        employee.setSalary(
                updatedEmployee.getSalary()
        );

        // Update department
        if (updatedEmployee.getDepartment() != null
                && updatedEmployee.getDepartment().getId() != null) {

            Department department = departmentRepository.findById(
                    updatedEmployee.getDepartment().getId()
            ).orElseThrow(
                    () -> new RuntimeException(
                            "Department not found"
                    )
            );

            employee.setDepartment(department);
        }

        // Update manager
        if (updatedEmployee.getManager() != null
                && updatedEmployee.getManager().getId() != null) {

            Employee manager = employeeRepository.findById(
                    updatedEmployee.getManager().getId()
            ).orElseThrow(
                    () -> new RuntimeException(
                            "Manager not found"
                    )
            );

            employee.setManager(manager);
        } else {
            employee.setManager(null);
        }

        return employeeRepository.save(employee);
    }

    // ==========================================
    // ACTIVATE EMPLOYEE
    // ==========================================

    public Employee activateEmployee(Long id) {

        Employee employee = getEmployeeOrThrow(id);

        employee.setActive(true);

        return employeeRepository.save(employee);
    }

    // ==========================================
    // DEACTIVATE EMPLOYEE
    // ==========================================

    public Employee deactivateEmployee(Long id) {

        Employee employee = getEmployeeOrThrow(id);

        employee.setActive(false);

        return employeeRepository.save(employee);
    }

    // ==========================================
    // DELETE EMPLOYEE
    // ==========================================

    public void deleteEmployee(Long id) {

        Employee employee = getEmployeeOrThrow(id);

        employeeRepository.delete(employee);
    }

    // ==========================================
    // TOTAL EMPLOYEES
    // ==========================================

    @Transactional(readOnly = true)
    public long getTotalEmployees() {

        return employeeRepository.count();
    }

    // ==========================================
    // TOTAL ACTIVE EMPLOYEES
    // ==========================================

    @Transactional(readOnly = true)
    public long getTotalActiveEmployees() {

        return employeeRepository.countByActiveTrue();
    }
}