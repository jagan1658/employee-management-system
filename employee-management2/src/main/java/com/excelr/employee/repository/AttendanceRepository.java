package com.excelr.employee.repository;

import com.excelr.employee.entity.Attendance;
import com.excelr.employee.entity.AttendanceStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    // Find attendance for an employee on a specific date
    Optional<Attendance> findByEmployeeIdAndAttendanceDate(
            Long employeeId,
            LocalDate attendanceDate
    );

    // Find complete attendance history of an employee
    List<Attendance> findByEmployeeIdOrderByAttendanceDateDesc(
            Long employeeId
    );

    // Find attendance records for a specific date
    List<Attendance> findByAttendanceDate(LocalDate attendanceDate);

    // Find attendance records between two dates
    List<Attendance> findByAttendanceDateBetween(
            LocalDate startDate,
            LocalDate endDate
    );

    // Find employee attendance between two dates
    List<Attendance> findByEmployeeIdAndAttendanceDateBetween(
            Long employeeId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Find attendance by status
    List<Attendance> findByStatus(AttendanceStatus status);

    // Count attendance records by employee and status
    long countByEmployeeIdAndStatus(
            Long employeeId,
            AttendanceStatus status
    );

    // Count attendance records for a specific date
    long countByAttendanceDate(LocalDate attendanceDate);

    // Check whether attendance already exists for an employee/date
    boolean existsByEmployeeIdAndAttendanceDate(
            Long employeeId,
            LocalDate attendanceDate
    );
}