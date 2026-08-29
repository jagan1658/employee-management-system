package com.excelr.employee.repository;

import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.LeaveRequest;
import com.excelr.employee.entity.LeaveStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    // Find all leave requests of an employee
    List<LeaveRequest> findByEmployee(Employee employee);

    // Find leave requests by employee ID
    List<LeaveRequest> findByEmployeeId(Long employeeId);

    // Find leave requests by status
    List<LeaveRequest> findByStatus(LeaveStatus status);

    // Find employee leave requests by status
    List<LeaveRequest> findByEmployeeIdAndStatus(
            Long employeeId,
            LeaveStatus status
    );

    // Find pending leave requests
    List<LeaveRequest> findByStatusOrderByCreatedAtDesc(
            LeaveStatus status
    );

    // Count pending leave requests
    long countByStatus(LeaveStatus status);

    // Count employee leave requests by status
    long countByEmployeeIdAndStatus(
            Long employeeId,
            LeaveStatus status
    );
}