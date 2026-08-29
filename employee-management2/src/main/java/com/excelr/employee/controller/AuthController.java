package com.excelr.employee.controller;

import com.excelr.employee.entity.AccountStatus;
import com.excelr.employee.entity.Role;
import com.excelr.employee.entity.User;
import com.excelr.employee.service.AuthService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176"
    }
)
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // ==========================================
    // REGISTER
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {

        try {

            // ==========================================
            // DEFAULT ROLE
            // ==========================================

            if (user.getRole() == null) {
                user.setRole(Role.EMPLOYEE);
            }

            // ==========================================
            // NEW ACCOUNT STATUS
            // ==========================================

            // Every newly registered account must
            // wait for approval.
            user.setStatus(AccountStatus.PENDING);

            // ==========================================
            // REGISTER USER
            // ==========================================

            User createdUser = authService.register(user);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(createdUser);

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                        Map.of(
                            "message",
                            e.getMessage()
                        )
                    );
        }
    }

    // ==========================================
    // LOGIN
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        try {

            User user = authService.login(
                    request.getEmail(),
                    request.getPassword()
            );

            Map<String, Object> response = new HashMap<>();

            response.put(
                    "message",
                    "Login successful"
            );

            response.put(
                    "userId",
                    user.getId()
            );

            response.put(
                    "firstName",
                    user.getFirstName()
            );

            response.put(
                    "lastName",
                    user.getLastName()
            );

            response.put(
                    "email",
                    user.getEmail()
            );

            response.put(
                    "role",
                    user.getRole()
            );

            response.put(
                    "status",
                    user.getStatus()
            );

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            // ==========================================
            // ACCOUNT NOT APPROVED
            // ==========================================

            if ("Account is not approved".equals(
                    e.getMessage())) {

                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(
                            Map.of(
                                "message",
                                e.getMessage()
                            )
                        );
            }

            // ==========================================
            // INVALID LOGIN
            // ==========================================

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(
                        Map.of(
                            "message",
                            e.getMessage()
                        )
                    );
        }
    }

    // ==========================================
    // LOGIN REQUEST DTO
    // ==========================================

    public static class LoginRequest {

        private String email;

        private String password;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}