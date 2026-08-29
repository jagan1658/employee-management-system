package com.excelr.employee.service;

import com.excelr.employee.entity.Attendance;
import com.excelr.employee.entity.AttendanceStatus;
import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.User;
import com.excelr.employee.repository.AttendanceRepository;
import com.excelr.employee.repository.EmployeeRepository;
import com.excelr.employee.repository.UserRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@Transactional
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    // ==========================================
    // OFFICE TIMINGS
    // ==========================================

    private static final LocalTime OFFICE_START_TIME =
            LocalTime.of(9, 0);

    private static final LocalTime ABSENT_CUTOFF_TIME =
            LocalTime.of(11, 0);

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            EmployeeRepository employeeRepository,
            UserRepository userRepository) {

        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // EMPLOYEE CLOCK IN
    // ==========================================

    public Attendance clockIn(Long employeeId) {

        Employee employee = getEmployee(employeeId);

        if (employee.getActive() == null || !employee.getActive()) {
            throw new RuntimeException(
                    "Inactive employee cannot clock in"
            );
        }

        LocalDate today = LocalDate.now();
        LocalTime currentTime = LocalTime.now();

        // Prevent duplicate attendance
        if (attendanceRepository
                .existsByEmployeeIdAndAttendanceDate(
                        employeeId,
                        today)) {

            throw new RuntimeException(
                    "Attendance already exists for today"
            );
        }

        Attendance attendance = new Attendance();

        attendance.setEmployee(employee);
        attendance.setAttendanceDate(today);
        attendance.setClockIn(currentTime);
        attendance.setManuallyUpdated(false);

        // ==========================================
        // AUTOMATIC STATUS
        // ==========================================

        if (!currentTime.isAfter(OFFICE_START_TIME)) {

            attendance.setStatus(
                    AttendanceStatus.PRESENT
            );

        } else {

            attendance.setStatus(
                    AttendanceStatus.LATE
            );
        }

        return attendanceRepository.save(attendance);
    }

    // ==========================================
    // EMPLOYEE CLOCK OUT
    // ==========================================

    public Attendance clockOut(Long employeeId) {

        LocalDate today = LocalDate.now();

        Attendance attendance =
                attendanceRepository
                        .findByEmployeeIdAndAttendanceDate(
                                employeeId,
                                today
                        )
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Please clock in first"
                                )
                        );

        if (attendance.getClockOut() != null) {

            throw new RuntimeException(
                    "Already clocked out for today"
            );
        }

        attendance.setClockOut(LocalTime.now());

        return attendanceRepository.save(attendance);
    }

    // ==========================================
    // GET TODAY'S ATTENDANCE
    // ==========================================

    @Transactional(readOnly = true)
    public Attendance getTodayAttendance(
            Long employeeId) {

        return attendanceRepository
                .findByEmployeeIdAndAttendanceDate(
                        employeeId,
                        LocalDate.now()
                )
                .orElse(null);
    }

    // ==========================================
    // GET EMPLOYEE ATTENDANCE HISTORY
    // ==========================================

    @Transactional(readOnly = true)
    public List<Attendance> getEmployeeAttendance(
            Long employeeId) {

        return attendanceRepository
                .findByEmployeeIdOrderByAttendanceDateDesc(
                        employeeId
                );
    }

    // ==========================================
    // GET EMPLOYEE ATTENDANCE BETWEEN DATES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Attendance> getEmployeeAttendanceBetween(
            Long employeeId,
            LocalDate startDate,
            LocalDate endDate) {

        validateDates(startDate, endDate);

        return attendanceRepository
                .findByEmployeeIdAndAttendanceDateBetween(
                        employeeId,
                        startDate,
                        endDate
                );
    }

    // ==========================================
    // GET ALL ATTENDANCE
    // ==========================================

    @Transactional(readOnly = true)
    public List<Attendance> getAllAttendance() {

        return attendanceRepository.findAll();
    }

    // ==========================================
    // GET ATTENDANCE BY DATE
    // ==========================================

    @Transactional(readOnly = true)
    public List<Attendance> getAttendanceByDate(
            LocalDate date) {

        return attendanceRepository
                .findByAttendanceDate(date);
    }

    // ==========================================
    // GET ATTENDANCE BETWEEN DATES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Attendance> getAttendanceBetween(
            LocalDate startDate,
            LocalDate endDate) {

        validateDates(startDate, endDate);

        return attendanceRepository
                .findByAttendanceDateBetween(
                        startDate,
                        endDate
                );
    }

    // ==========================================
    // AUTOMATIC ABSENT MARKING
    // ==========================================
    //
    // Runs every day at 11:00 AM.
    //
    // Employees who:
    // 1. Are active
    // 2. Have no attendance record today
    //
    // will automatically receive ABSENT status.
    //
    // ==========================================

    @Scheduled(cron = "0 0 11 * * *")
    public void markAbsentEmployees() {

        LocalDate today = LocalDate.now();

        List<Employee> activeEmployees =
                employeeRepository.findByActiveTrue();

        for (Employee employee : activeEmployees) {

            boolean attendanceExists =
                    attendanceRepository
                            .existsByEmployeeIdAndAttendanceDate(
                                    employee.getId(),
                                    today
                            );

            if (!attendanceExists) {

                Attendance attendance = new Attendance();

                attendance.setEmployee(employee);
                attendance.setAttendanceDate(today);
                attendance.setClockIn(null);
                attendance.setClockOut(null);
                attendance.setStatus(
                        AttendanceStatus.ABSENT
                );
                attendance.setManuallyUpdated(false);
                attendance.setRemarks(
                        "Automatically marked absent after 11:00 AM"
                );

                attendanceRepository.save(attendance);
            }
        }
    }

    // ==========================================
    // MANUAL ATTENDANCE
    // ==========================================

    public Attendance addManualAttendance(
            Long employeeId,
            Attendance attendance,
            Long updatedByUserId) {

        Employee employee = getEmployee(employeeId);

        if (attendance.getAttendanceDate() == null) {

            throw new RuntimeException(
                    "Attendance date is required"
            );
        }

        if (attendance.getStatus() == null) {

            throw new RuntimeException(
                    "Attendance status is required"
            );
        }

        if (attendanceRepository
                .existsByEmployeeIdAndAttendanceDate(
                        employeeId,
                        attendance.getAttendanceDate())) {

            throw new RuntimeException(
                    "Attendance already exists for this date"
            );
        }

        User updatedBy =
                userRepository.findById(updatedByUserId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "User who updated attendance was not found"
                                )
                        );

        attendance.setEmployee(employee);
        attendance.setManuallyUpdated(true);
        attendance.setUpdatedBy(updatedBy);

        return attendanceRepository.save(attendance);
    }

    // ==========================================
    // UPDATE ATTENDANCE
    // ==========================================

    public Attendance updateAttendance(
            Long attendanceId,
            Attendance updatedAttendance,
            Long updatedByUserId) {

        Attendance attendance =
                attendanceRepository.findById(attendanceId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Attendance not found with id: "
                                                + attendanceId
                                )
                        );

        User updatedBy =
                userRepository.findById(updatedByUserId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "User who updated attendance was not found"
                                )
                        );

        // ==========================================
        // UPDATE DATE
        // ==========================================

        if (updatedAttendance.getAttendanceDate() != null) {

            LocalDate newDate =
                    updatedAttendance.getAttendanceDate();

            boolean duplicate =
                    attendanceRepository
                            .existsByEmployeeIdAndAttendanceDate(
                                    attendance.getEmployee().getId(),
                                    newDate
                            );

            if (duplicate
                    && !newDate.equals(
                            attendance.getAttendanceDate())) {

                throw new RuntimeException(
                        "Attendance already exists for this date"
                );
            }

            attendance.setAttendanceDate(newDate);
        }

        // ==========================================
        // UPDATE CLOCK IN
        // ==========================================

        attendance.setClockIn(
                updatedAttendance.getClockIn()
        );

        // ==========================================
        // UPDATE CLOCK OUT
        // ==========================================

        attendance.setClockOut(
                updatedAttendance.getClockOut()
        );

        // ==========================================
        // UPDATE STATUS
        // ==========================================

        if (updatedAttendance.getStatus() != null) {

            attendance.setStatus(
                    updatedAttendance.getStatus()
            );
        }

        // ==========================================
        // UPDATE REMARKS
        // ==========================================

        attendance.setRemarks(
                updatedAttendance.getRemarks()
        );

        // ==========================================
        // MARK AS MANUALLY UPDATED
        // ==========================================

        attendance.setManuallyUpdated(true);
        attendance.setUpdatedBy(updatedBy);

        return attendanceRepository.save(attendance);
    }

    // ==========================================
    // DELETE ATTENDANCE
    // ==========================================

    public void deleteAttendance(Long attendanceId) {

        Attendance attendance =
                attendanceRepository.findById(attendanceId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Attendance not found with id: "
                                                + attendanceId
                                )
                        );

        attendanceRepository.delete(attendance);
    }

    // ==========================================
    // COUNT PRESENT DAYS
    // ==========================================

    @Transactional(readOnly = true)
    public long getPresentDays(Long employeeId) {

        return attendanceRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        AttendanceStatus.PRESENT
                );
    }

    // ==========================================
    // COUNT ABSENT DAYS
    // ==========================================

    @Transactional(readOnly = true)
    public long getAbsentDays(Long employeeId) {

        return attendanceRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        AttendanceStatus.ABSENT
                );
    }

    // ==========================================
    // COUNT LATE DAYS
    // ==========================================

    @Transactional(readOnly = true)
    public long getLateDays(Long employeeId) {

        return attendanceRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        AttendanceStatus.LATE
                );
    }

    // ==========================================
    // COUNT HALF DAYS
    // ==========================================

    @Transactional(readOnly = true)
    public long getHalfDays(Long employeeId) {

        return attendanceRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        AttendanceStatus.HALF_DAY
                );
    }

    // ==========================================
    // COUNT ON-LEAVE DAYS
    // ==========================================

    @Transactional(readOnly = true)
    public long getOnLeaveDays(Long employeeId) {

        return attendanceRepository
                .countByEmployeeIdAndStatus(
                        employeeId,
                        AttendanceStatus.ON_LEAVE
                );
    }

    // ==========================================
    // ATTENDANCE DAYS INCLUDING HALF DAYS
    // ==========================================

    @Transactional(readOnly = true)
    public double getAttendanceDays(Long employeeId) {

        long present =
                getPresentDays(employeeId);

        long late =
                getLateDays(employeeId);

        long halfDay =
                getHalfDays(employeeId);

        /*
         * PRESENT = 1 day
         * LATE = 1 day
         * HALF_DAY = 0.5 day
         */

        return present
                + late
                + (halfDay * 0.5);
    }

    // ==========================================
    // INTERNAL EMPLOYEE LOOKUP
    // ==========================================

    private Employee getEmployee(Long employeeId) {

        return employeeRepository.findById(employeeId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Employee not found with id: "
                                        + employeeId
                        )
                );
    }

    // ==========================================
    // DATE VALIDATION
    // ==========================================

    private void validateDates(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {

            throw new RuntimeException(
                    "Start date and end date are required"
            );
        }

        if (endDate.isBefore(startDate)) {

            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }
    }
}