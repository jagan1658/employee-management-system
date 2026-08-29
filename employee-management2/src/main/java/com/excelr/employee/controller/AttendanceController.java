package com.excelr.employee.controller;

import com.excelr.employee.entity.Attendance;
import com.excelr.employee.service.AttendanceService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(
	    origins = {
	        "http://localhost:5173",
	        "http://localhost:5174",
	        "http://localhost:5175",
	        "http://localhost:5176"
	    }
	)
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(
            AttendanceService attendanceService) {

        this.attendanceService = attendanceService;
    }

    // ==========================================
    // EMPLOYEE CLOCK IN
    // ==========================================

    @PostMapping("/clock-in/{employeeId}")
    public ResponseEntity<Attendance> clockIn(
            @PathVariable Long employeeId) {

        Attendance attendance =
                attendanceService.clockIn(employeeId);

        return new ResponseEntity<>(
                attendance,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // EMPLOYEE CLOCK OUT
    // ==========================================

    @PutMapping("/clock-out/{employeeId}")
    public ResponseEntity<Attendance> clockOut(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                attendanceService.clockOut(employeeId)
        );
    }

    // ==========================================
    // GET TODAY'S ATTENDANCE
    // ==========================================

    @GetMapping("/today/{employeeId}")
    public ResponseEntity<Attendance> getTodayAttendance(
            @PathVariable Long employeeId) {

        Attendance attendance =
                attendanceService.getTodayAttendance(employeeId);

        if (attendance == null) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(attendance);
    }

    // ==========================================
    // GET EMPLOYEE ATTENDANCE HISTORY
    // ==========================================

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Attendance>>
    getEmployeeAttendance(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                attendanceService
                        .getEmployeeAttendance(employeeId)
        );
    }

    // ==========================================
    // GET EMPLOYEE ATTENDANCE BETWEEN DATES
    // ==========================================

    @GetMapping("/employee/{employeeId}/between")
    public ResponseEntity<List<Attendance>>
    getEmployeeAttendanceBetween(
            @PathVariable Long employeeId,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                attendanceService
                        .getEmployeeAttendanceBetween(
                                employeeId,
                                startDate,
                                endDate
                        )
        );
    }

    // ==========================================
    // GET ALL ATTENDANCE
    // ==========================================

    @GetMapping
    public ResponseEntity<List<Attendance>>
    getAllAttendance() {

        return ResponseEntity.ok(
                attendanceService.getAllAttendance()
        );
    }

    // ==========================================
    // GET ATTENDANCE BY DATE
    // ==========================================

    @GetMapping("/date")
    public ResponseEntity<List<Attendance>>
    getAttendanceByDate(

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        return ResponseEntity.ok(
                attendanceService
                        .getAttendanceByDate(date)
        );
    }

    // ==========================================
    // GET ATTENDANCE BETWEEN DATES
    // ==========================================

    @GetMapping("/between")
    public ResponseEntity<List<Attendance>>
    getAttendanceBetween(

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                attendanceService
                        .getAttendanceBetween(
                                startDate,
                                endDate
                        )
        );
    }

    // ==========================================
    // ADD MANUAL ATTENDANCE
    // ==========================================

    @PostMapping("/manual/{employeeId}")
    public ResponseEntity<Attendance> addManualAttendance(
            @PathVariable Long employeeId,

            @RequestParam Long updatedByUserId,

            @RequestBody Attendance attendance) {

        Attendance createdAttendance =
                attendanceService.addManualAttendance(
                        employeeId,
                        attendance,
                        updatedByUserId
                );

        return new ResponseEntity<>(
                createdAttendance,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // UPDATE ATTENDANCE
    // ==========================================

    @PutMapping("/{attendanceId}")
    public ResponseEntity<Attendance> updateAttendance(
            @PathVariable Long attendanceId,

            @RequestParam Long updatedByUserId,

            @RequestBody Attendance updatedAttendance) {

        return ResponseEntity.ok(
                attendanceService.updateAttendance(
                        attendanceId,
                        updatedAttendance,
                        updatedByUserId
                )
        );
    }

    // ==========================================
    // DELETE ATTENDANCE
    // ==========================================

    @DeleteMapping("/{attendanceId}")
    public ResponseEntity<Void> deleteAttendance(
            @PathVariable Long attendanceId) {

        attendanceService.deleteAttendance(attendanceId);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // EMPLOYEE PRESENT DAYS
    // ==========================================

    @GetMapping("/count/present/{employeeId}")
    public ResponseEntity<Long> getPresentDays(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                attendanceService.getPresentDays(employeeId)
        );
    }

    // ==========================================
    // EMPLOYEE ABSENT DAYS
    // ==========================================

    @GetMapping("/count/absent/{employeeId}")
    public ResponseEntity<Long> getAbsentDays(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                attendanceService.getAbsentDays(employeeId)
        );
    }

    // ==========================================
    // EMPLOYEE LATE DAYS
    // ==========================================

    @GetMapping("/count/late/{employeeId}")
    public ResponseEntity<Long> getLateDays(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                attendanceService.getLateDays(employeeId)
        );
    }
}