package com.excelr.employee.service;

import com.excelr.employee.entity.AccountStatus;
import com.excelr.employee.entity.Employee;
import com.excelr.employee.entity.Role;
import com.excelr.employee.entity.User;
import com.excelr.employee.repository.EmployeeRepository;
import com.excelr.employee.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // CREATE USER
    // ==========================================

    public User createUser(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        return userRepository.save(user);
    }

    // ==========================================
    // FIND USER BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public Optional<User> getUserById(Long id) {

        return userRepository.findById(id);
    }

    // ==========================================
    // FIND USER BY EMAIL
    // ==========================================

    @Transactional(readOnly = true)
    public Optional<User> getUserByEmail(String email) {

        return userRepository.findByEmail(email);
    }

    // ==========================================
    // GET ALL USERS
    // ==========================================

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {

        return userRepository.findAll();
    }

    // ==========================================
    // GET USERS BY ROLE
    // ==========================================

    @Transactional(readOnly = true)
    public List<User> getUsersByRole(Role role) {

        return userRepository.findByRole(role);
    }

    // ==========================================
    // GET USERS BY STATUS
    // ==========================================

    @Transactional(readOnly = true)
    public List<User> getUsersByStatus(AccountStatus status) {

        return userRepository.findByStatus(status);
    }

    // ==========================================
    // GET PENDING USERS
    // ==========================================

    @Transactional(readOnly = true)
    public List<User> getPendingUsers() {

        return userRepository.findByStatus(AccountStatus.PENDING);
    }

    // ==========================================
    // APPROVE USER
    // ==========================================

    public User approveUser(Long id) {

        User user = getUserOrThrow(id);

        // ------------------------------------------
        // APPROVE ACCOUNT
        // ------------------------------------------

        user.setStatus(AccountStatus.APPROVED);

        User savedUser = userRepository.save(user);

        // ------------------------------------------
        // CREATE EMPLOYEE RECORD
        // ------------------------------------------

        if (user.getRole() == Role.EMPLOYEE) {

            Optional<Employee> existingEmployee =
                    employeeRepository.findByUserId(user.getId());

            // --------------------------------------
            // EMPLOYEE ALREADY EXISTS
            // --------------------------------------

            if (existingEmployee.isEmpty()) {

                String employeeCode = generateUniqueEmployeeCode();

                Employee employee = Employee.builder()
                        .employeeCode(employeeCode)
                        .user(savedUser)
                        .joiningDate(LocalDate.now())
                        .active(true)
                        .build();

                employeeRepository.save(employee);
            }
        }

        return savedUser;
    }

    // ==========================================
    // GENERATE UNIQUE EMPLOYEE CODE
    // ==========================================

    private String generateUniqueEmployeeCode() {

        int number = 1;

        while (true) {

            String employeeCode =
                    String.format("EMP%03d", number);

            Optional<Employee> existing =
                    employeeRepository
                            .findByEmployeeCode(employeeCode);

            if (existing.isEmpty()) {

                return employeeCode;
            }

            number++;
        }
    }

    // ==========================================
    // RESET USER PASSWORD
    // ==========================================

    public User resetPassword(
            Long id,
            String newPassword) {

        User user = getUserOrThrow(id);

        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        return userRepository.save(user);
    }

    // ==========================================
    // REJECT USER
    // ==========================================

    public User rejectUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.REJECTED);

        return userRepository.save(user);
    }

    // ==========================================
    // ACTIVATE USER
    // ==========================================

    public User activateUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.APPROVED);

        // ------------------------------------------
        // MAKE SURE EMPLOYEE RECORD EXISTS
        // ------------------------------------------

        if (user.getRole() == Role.EMPLOYEE) {

            Optional<Employee> existingEmployee =
                    employeeRepository.findByUserId(user.getId());

            if (existingEmployee.isEmpty()) {

                String employeeCode =
                        generateUniqueEmployeeCode();

                Employee employee = Employee.builder()
                        .employeeCode(employeeCode)
                        .user(user)
                        .joiningDate(LocalDate.now())
                        .active(true)
                        .build();

                employeeRepository.save(employee);
            }
        }

        return userRepository.save(user);
    }

    // ==========================================
    // DEACTIVATE USER
    // ==========================================

    public User deactivateUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.INACTIVE);

        return userRepository.save(user);
    }

    // ==========================================
    // DELETE USER
    // ==========================================

    public void deleteUser(Long id) {

        User user = getUserOrThrow(id);

        userRepository.delete(user);
    }

    // ==========================================
    // COUNT USERS
    // ==========================================

    @Transactional(readOnly = true)
    public long getTotalUsers() {

        return userRepository.count();
    }

    // ==========================================
    // INTERNAL HELPER
    // ==========================================

    private User getUserOrThrow(Long id) {

        return userRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found with id: " + id
                        )
                );
    }
}