package com.excelr.employee.service;

import com.excelr.employee.entity.Department;
import com.excelr.employee.repository.DepartmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    // Create department
    public Department createDepartment(Department department) {

        if (departmentRepository.existsByName(department.getName())) {
            throw new RuntimeException("Department already exists");
        }

        return departmentRepository.save(department);
    }

    // Get department by ID
    @Transactional(readOnly = true)
    public Optional<Department> getDepartmentById(Long id) {

        return departmentRepository.findById(id);
    }

    // Get all departments
    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {

        return departmentRepository.findAll();
    }

    // Get active departments
    @Transactional(readOnly = true)
    public List<Department> getActiveDepartments() {

        return departmentRepository.findByActiveTrue();
    }

    // Get inactive departments
    @Transactional(readOnly = true)
    public List<Department> getInactiveDepartments() {

        return departmentRepository.findByActiveFalse();
    }

    // Update department
    public Department updateDepartment(
            Long id,
            Department updatedDepartment
    ) {

        Department department = getDepartmentOrThrow(id);

        if (!department.getName().equals(updatedDepartment.getName())
                && departmentRepository.existsByName(updatedDepartment.getName())) {

            throw new RuntimeException("Department name already exists");
        }

        department.setName(updatedDepartment.getName());
        department.setDescription(updatedDepartment.getDescription());

        return departmentRepository.save(department);
    }

    // Activate department
    public Department activateDepartment(Long id) {

        Department department = getDepartmentOrThrow(id);

        department.setActive(true);

        return departmentRepository.save(department);
    }

    // Deactivate department
    public Department deactivateDepartment(Long id) {

        Department department = getDepartmentOrThrow(id);

        department.setActive(false);

        return departmentRepository.save(department);
    }

    // Delete department
    public void deleteDepartment(Long id) {

        Department department = getDepartmentOrThrow(id);

        departmentRepository.delete(department);
    }

    // Count active departments
    @Transactional(readOnly = true)
    public long getTotalActiveDepartments() {

        return departmentRepository.countByActiveTrue();
    }

    // Internal helper
    private Department getDepartmentOrThrow(Long id) {

        return departmentRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Department not found with id: " + id
                        )
                );
    }
}