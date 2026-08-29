package com.excelr.employee.repository;

import com.excelr.employee.entity.AccountStatus;
import com.excelr.employee.entity.Role;
import com.excelr.employee.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find user by email - mainly used during login
    Optional<User> findByEmail(String email);

    // Check whether email already exists
    boolean existsByEmail(String email);

    // Find users by role
    List<User> findByRole(Role role);

    // Find users by account status
    List<User> findByStatus(AccountStatus status);

    // Find users by role and status
    List<User> findByRoleAndStatus(Role role, AccountStatus status);
}