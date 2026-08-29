package com.excelr.employee.service;

import com.excelr.employee.entity.AccountStatus;
import com.excelr.employee.entity.User;
import com.excelr.employee.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;

        this.passwordEncoder = passwordEncoder;
    }

    // ==========================================
    // LOGIN
    // ==========================================

    @Transactional(readOnly = true)
    public User login(
            String email,
            String password) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(
                    () -> new RuntimeException(
                        "Invalid email or password"
                    )
                );

        // ==========================================
        // CHECK ACCOUNT STATUS
        // ==========================================

        if (user.getStatus() != AccountStatus.APPROVED) {

            throw new RuntimeException(
                    "Account is not approved"
            );
        }

        // ==========================================
        // CHECK PASSWORD
        // ==========================================

        if (password == null
                || !passwordEncoder.matches(
                        password,
                        user.getPassword()
                )) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        return user;
    }

    // ==========================================
    // REGISTER
    // ==========================================

    public User register(User user) {

        // ==========================================
        // CHECK EMAIL
        // ==========================================

        if (user.getEmail() == null
                || user.getEmail().trim().isEmpty()) {

            throw new RuntimeException(
                    "Email is required"
            );
        }

        // ==========================================
        // CHECK PASSWORD
        // ==========================================

        if (user.getPassword() == null
                || user.getPassword().trim().isEmpty()) {

            throw new RuntimeException(
                    "Password is required"
            );
        }

        // ==========================================
        // CHECK EMAIL ALREADY EXISTS
        // ==========================================

        if (userRepository.existsByEmail(
                user.getEmail().trim())) {

            throw new RuntimeException(
                    "Email already exists"
            );
        }

        // ==========================================
        // CLEAN EMAIL
        // ==========================================

        user.setEmail(
                user.getEmail().trim()
        );

        // ==========================================
        // ENCRYPT PASSWORD
        // ==========================================

        user.setPassword(
                passwordEncoder.encode(
                        user.getPassword()
                )
        );

        // ==========================================
        // DEFAULT ROLE
        // ==========================================

        if (user.getRole() == null) {

            user.setRole(
                    com.excelr.employee.entity.Role.EMPLOYEE
            );
        }

        // ==========================================
        // DEFAULT STATUS
        // ==========================================

        if (user.getStatus() == null) {

            user.setStatus(
                    AccountStatus.PENDING
            );
        }

        // ==========================================
        // SAVE USER
        // ==========================================

        return userRepository.save(user);
    }
}