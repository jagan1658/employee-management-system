package com.excelr.employee.controller;

import com.excelr.employee.entity.AccountStatus;
import com.excelr.employee.entity.Role;
import com.excelr.employee.entity.User;
import com.excelr.employee.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(
	    origins = {
	        "http://localhost:5173",
	        "http://localhost:5174",
	        "http://localhost:5175",
	        "http://localhost:5176"
	    }
	)
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ==========================================
    // CREATE USER
    // ==========================================

    @PostMapping
    public ResponseEntity<User> createUser(
            @RequestBody User user) {

        User createdUser = userService.createUser(user);

        return new ResponseEntity<>(
                createdUser,
                HttpStatus.CREATED
        );
    }

    // ==========================================
    // GET ALL USERS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {

        return ResponseEntity.ok(
                userService.getAllUsers()
        );
    }

    // ==========================================
    // GET USER BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(
            @PathVariable Long id) {

        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // ==========================================
    // GET USER BY EMAIL
    // ==========================================

    @GetMapping("/email/{email}")
    public ResponseEntity<User> getUserByEmail(
            @PathVariable String email) {

        return userService.getUserByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // ==========================================
    // GET USERS BY ROLE
    // ==========================================

    @GetMapping("/role/{role}")
    public ResponseEntity<List<User>> getUsersByRole(
            @PathVariable Role role) {

        return ResponseEntity.ok(
                userService.getUsersByRole(role)
        );
    }

    // ==========================================
    // GET USERS BY STATUS
    // ==========================================

    @GetMapping("/status/{status}")
    public ResponseEntity<List<User>> getUsersByStatus(
            @PathVariable AccountStatus status) {

        return ResponseEntity.ok(
                userService.getUsersByStatus(status)
        );
    }

    // ==========================================
    // GET PENDING USERS
    // ==========================================

    @GetMapping("/pending")
    public ResponseEntity<List<User>> getPendingUsers() {

        return ResponseEntity.ok(
                userService.getPendingUsers()
        );
    }

    // ==========================================
    // APPROVE USER
    // ==========================================

    @PutMapping("/{id}/approve")
    public ResponseEntity<User> approveUser(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                userService.approveUser(id)
        );
    }

    // ==========================================
    // REJECT USER
    // ==========================================

    @PutMapping("/{id}/reject")
    public ResponseEntity<User> rejectUser(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                userService.rejectUser(id)
        );
    }

    // ==========================================
    // ACTIVATE USER
    // ==========================================

    @PutMapping("/{id}/activate")
    public ResponseEntity<User> activateUser(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                userService.activateUser(id)
        );
    }

    // ==========================================
    // DEACTIVATE USER
    // ==========================================

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<User> deactivateUser(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                userService.deactivateUser(id)
        );
    }
 // ==========================================
 // RESET PASSWORD
 // ==========================================

 @PutMapping("/{id}/reset-password")
 public ResponseEntity<User> resetPassword(
         @PathVariable Long id,
         @RequestParam String newPassword) {

     return ResponseEntity.ok(
             userService.resetPassword(
                     id,
                     newPassword
             )
     );
 }

    // ==========================================
    // DELETE USER
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long id) {

        userService.deleteUser(id);

        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // TOTAL USERS
    // ==========================================

    @GetMapping("/count")
    public ResponseEntity<Long> getTotalUsers() {

        return ResponseEntity.ok(
                userService.getTotalUsers()
        );
    }
}