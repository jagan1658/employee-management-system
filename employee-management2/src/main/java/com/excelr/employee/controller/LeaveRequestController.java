package com.excelr.employee.controller;

import com.excelr.employee.entity.LeaveRequest;
import com.excelr.employee.entity.LeaveStatus;
import com.excelr.employee.service.LeaveRequestService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(
	    origins = {
	        "http://localhost:5173",
	        "http://localhost:5174",
	        "http://localhost:5175",
	        "http://localhost:5176"
	    }
	)
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    public LeaveRequestController(
            LeaveRequestService leaveRequestService) {

        this.leaveRequestService = leaveRequestService;
    }

    // ==========================================
    // APPLY FOR LEAVE
    // ==========================================

    @PostMapping("/employee/{employeeId}")
    public ResponseEntity<LeaveRequest> applyLeave(
            @PathVariable Long employeeId,
            @RequestBody LeaveRequest leaveRequest) {

        LeaveRequest createdLeave =
                leaveRequestService.applyLeave(
                        employeeId,
                        leaveRequest
                );

        return new ResponseEntity<>(
                createdLeave,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // GET ALL LEAVE REQUESTS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<LeaveRequest>>
    getAllLeaveRequests() {

        return ResponseEntity.ok(
                leaveRequestService.getAllLeaveRequests()
        );
    }

    // ==========================================
    // GET LEAVE REQUEST BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<LeaveRequest> getLeaveById(
            @PathVariable Long id) {

        try {

            return ResponseEntity.ok(
                    leaveRequestService.getLeaveById(id)
            );

        } catch (RuntimeException e) {

            return ResponseEntity.notFound().build();
        }
    }

    // ==========================================
    // GET EMPLOYEE LEAVE HISTORY
    // ==========================================

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<LeaveRequest>>
    getEmployeeLeaveHistory(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                leaveRequestService
                        .getEmployeeLeaveHistory(employeeId)
        );
    }

    // ==========================================
    // GET PENDING LEAVE REQUESTS
    // ==========================================

    @GetMapping("/pending")
    public ResponseEntity<List<LeaveRequest>>
    getPendingLeaveRequests() {

        return ResponseEntity.ok(
                leaveRequestService
                        .getPendingLeaveRequests()
        );
    }

    // ==========================================
    // GET LEAVE REQUESTS BY STATUS
    // ==========================================

    @GetMapping("/status/{status}")
    public ResponseEntity<List<LeaveRequest>>
    getLeaveRequestsByStatus(
            @PathVariable LeaveStatus status) {

        return ResponseEntity.ok(
                leaveRequestService
                        .getAllLeaveRequests()
                        .stream()
                        .filter(
                                leave ->
                                        leave.getStatus() == status
                        )
                        .toList()
        );
    }

    // ==========================================
    // APPROVE LEAVE
    // ==========================================

    @PutMapping("/{id}/approve")
    public ResponseEntity<LeaveRequest> approveLeave(
            @PathVariable Long id,
            @RequestParam Long reviewedBy,
            @RequestParam(required = false) String comment) {

        return ResponseEntity.ok(
                leaveRequestService.approveLeave(
                        id,
                        reviewedBy,
                        comment
                )
        );
    }

    // ==========================================
    // REJECT LEAVE
    // ==========================================

    @PutMapping("/{id}/reject")
    public ResponseEntity<LeaveRequest> rejectLeave(
            @PathVariable Long id,
            @RequestParam Long reviewedBy,
            @RequestParam(required = false) String comment) {

        return ResponseEntity.ok(
                leaveRequestService.rejectLeave(
                        id,
                        reviewedBy,
                        comment
                )
        );
    }

    // ==========================================
    // CANCEL LEAVE
    // ==========================================

    @PutMapping("/{id}/cancel")
    public ResponseEntity<LeaveRequest> cancelLeave(
            @PathVariable Long id,
            @RequestParam Long employeeId) {

        return ResponseEntity.ok(
                leaveRequestService.cancelLeave(
                        id,
                        employeeId
                )
        );
    }

    // ==========================================
    // PENDING LEAVE COUNT - ALL EMPLOYEES
    // ==========================================

    @GetMapping("/count/pending")
    public ResponseEntity<Long> getPendingLeaveCount() {

        return ResponseEntity.ok(
                leaveRequestService.getPendingLeaveCount()
        );
    }

    // ==========================================
    // EMPLOYEE PENDING LEAVE COUNT
    // ==========================================

    @GetMapping("/count/pending/employee/{employeeId}")
    public ResponseEntity<Long> getEmployeePendingLeaveCount(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                leaveRequestService
                        .getPendingLeaveCount(employeeId)
        );
    }

    // ==========================================
    // EMPLOYEE APPROVED LEAVE COUNT
    // ==========================================

    @GetMapping("/count/approved/employee/{employeeId}")
    public ResponseEntity<Long> getEmployeeApprovedLeaveCount(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                leaveRequestService
                        .getApprovedLeaveCount(employeeId)
        );
    }

    // ==========================================
    // TOTAL PENDING APPROVALS
    // ==========================================

    @GetMapping("/count/pending-approvals")
    public ResponseEntity<Long> getTotalPendingApprovals() {

        return ResponseEntity.ok(
                leaveRequestService
                        .getTotalPendingApprovals()
        );
    }
}