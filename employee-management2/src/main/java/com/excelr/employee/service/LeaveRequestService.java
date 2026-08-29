package com.excelr.employee.service;

import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.LeaveStatus;
import org.springframework.transaction.annotation.Transactional;
import com.excelr.employee.entity.LeaveRequest;
import com.excelr.employee.entity.LeaveStatus;
import com.excelr.employee.repository.EmployeeRepository;
import com.excelr.employee.repository.LeaveRequestRepository;
import com.excelr.employee.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public LeaveRequestService(
            LeaveRequestRepository leaveRequestRepository,
            EmployeeRepository employeeRepository,
            UserRepository userRepository) {

        this.leaveRequestRepository = leaveRequestRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // APPLY FOR LEAVE
    // ==========================================

    public LeaveRequest applyLeave(
            Long employeeId,
            LeaveRequest leaveRequest) {

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Employee not found with id: " + employeeId
                        )
                );

        if (leaveRequest.getStartDate() == null
                || leaveRequest.getEndDate() == null) {

            throw new RuntimeException(
                    "Start date and end date are required"
            );
        }

        if (leaveRequest.getEndDate()
                .isBefore(leaveRequest.getStartDate())) {

            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }

        if (leaveRequest.getReason() == null
                || leaveRequest.getReason().trim().isEmpty()) {

            throw new RuntimeException(
                    "Leave reason is required"
            );
        }

        leaveRequest.setEmployee(employee);
        leaveRequest.setStatus(LeaveStatus.PENDING);

        return leaveRequestRepository.save(leaveRequest);
    }

    // ==========================================
    // GET LEAVE BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public LeaveRequest getLeaveById(Long id) {

        return leaveRequestRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Leave request not found with id: " + id
                        )
                );
    }

    // ==========================================
    // GET ALL LEAVE REQUESTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<LeaveRequest> getAllLeaveRequests() {

        return leaveRequestRepository.findAll();
    }

    // ==========================================
    // GET EMPLOYEE LEAVE HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<LeaveRequest> getEmployeeLeaveHistory(
            Long employeeId) {

        return leaveRequestRepository
                .findByEmployeeId(employeeId);
    }

    // ==========================================
    // GET PENDING LEAVE REQUESTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<LeaveRequest> getPendingLeaveRequests() {

        return leaveRequestRepository
                .findByStatusOrderByCreatedAtDesc(
                        LeaveStatus.PENDING
                );
    }

    // ==========================================
    // APPROVE LEAVE
    // ==========================================

    public LeaveRequest approveLeave(
            Long leaveId,
            Long reviewerId,
            String reviewComment) {

        LeaveRequest leaveRequest = getLeaveById(leaveId);

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {

            throw new RuntimeException(
                    "Only pending leave requests can be approved"
            );
        }

        userRepository.findById(reviewerId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Reviewer not found"
                        )
                );

        leaveRequest.setStatus(LeaveStatus.APPROVED);
        leaveRequest.setReviewedBy(
                userRepository.findById(reviewerId).get()
        );
        leaveRequest.setReviewedAt(
                LocalDateTime.now()
        );
        leaveRequest.setReviewComment(
                reviewComment
        );

        return leaveRequestRepository.save(leaveRequest);
    }

    // ==========================================
    // REJECT LEAVE
    // ==========================================

    public LeaveRequest rejectLeave(
            Long leaveId,
            Long reviewerId,
            String reviewComment) {

        LeaveRequest leaveRequest = getLeaveById(leaveId);

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {

            throw new RuntimeException(
                    "Only pending leave requests can be rejected"
            );
        }

        userRepository.findById(reviewerId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Reviewer not found"
                        )
                );

        leaveRequest.setStatus(LeaveStatus.REJECTED);
        leaveRequest.setReviewedBy(
                userRepository.findById(reviewerId).get()
        );
        leaveRequest.setReviewedAt(
                LocalDateTime.now()
        );
        leaveRequest.setReviewComment(
                reviewComment
        );

        return leaveRequestRepository.save(leaveRequest);
    }

    // ==========================================
    // CANCEL LEAVE
    // ==========================================

    public LeaveRequest cancelLeave(
            Long leaveId,
            Long employeeId) {

        LeaveRequest leaveRequest = getLeaveById(leaveId);

        if (!leaveRequest.getEmployee()
                .getId()
                .equals(employeeId)) {

            throw new RuntimeException(
                    "You can only cancel your own leave request"
            );
        }

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {

            throw new RuntimeException(
                    "Only pending leave requests can be cancelled"
            );
        }

        leaveRequest.setStatus(LeaveStatus.CANCELLED);

        return leaveRequestRepository.save(leaveRequest);
    }

    // ==========================================
    // EMPLOYEE PENDING LEAVE COUNT
    // ==========================================

    @Transactional(readOnly = true)
    public long getPendingLeaveCount(Long employeeId) {

        return leaveRequestRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        LeaveStatus.PENDING
                );
    }

    // ==========================================
    // EMPLOYEE APPROVED LEAVE COUNT
    // ==========================================

    @Transactional(readOnly = true)
    public long getApprovedLeaveCount(Long employeeId) {

        return leaveRequestRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        LeaveStatus.APPROVED
                );
    }

    // ==========================================
    // TOTAL PENDING APPROVALS
    // ==========================================

    @Transactional(readOnly = true)
    public long getTotalPendingApprovals() {

        return leaveRequestRepository
                .countByStatus(
                        LeaveStatus.PENDING
                );
    }
 // ==========================================
 // PENDING LEAVE COUNT
 // ==========================================

 @Transactional(readOnly = true)
 public long getPendingLeaveCount() {

     return leaveRequestRepository
             .countByStatus(LeaveStatus.PENDING);
 }
}