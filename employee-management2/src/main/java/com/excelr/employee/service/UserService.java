package com.excelr.employee.service;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.excelr.employee.entity.AccountStatus;
import com.excelr.employee.entity.Role;
import com.excelr.employee.entity.User;
import com.excelr.employee.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	public UserService(
	        UserRepository userRepository,
	        PasswordEncoder passwordEncoder) {

	    this.userRepository = userRepository;
	    this.passwordEncoder = passwordEncoder;
	}

    // Create a new user
    public User createUser(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        return userRepository.save(user);
    }

    // Find user by ID
    @Transactional(readOnly = true)
    public Optional<User> getUserById(Long id) {

        return userRepository.findById(id);
    }

    // Find user by email
    @Transactional(readOnly = true)
    public Optional<User> getUserByEmail(String email) {

        return userRepository.findByEmail(email);
    }

    // Get all users
    @Transactional(readOnly = true)
    public List<User> getAllUsers() {

        return userRepository.findAll();
    }

    // Get users by role
    @Transactional(readOnly = true)
    public List<User> getUsersByRole(Role role) {

        return userRepository.findByRole(role);
    }

    // Get users by account status
    @Transactional(readOnly = true)
    public List<User> getUsersByStatus(AccountStatus status) {

        return userRepository.findByStatus(status);
    }

    // Get pending users
    @Transactional(readOnly = true)
    public List<User> getPendingUsers() {

        return userRepository.findByStatus(AccountStatus.PENDING);
    }

    // Approve user
    public User approveUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.APPROVED);

        return userRepository.save(user);
    }// Reset user password
    public User resetPassword(Long id, String newPassword) {

        User user = getUserOrThrow(id);

        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        return userRepository.save(user);
    }

    // Reject user
    public User rejectUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.REJECTED);

        return userRepository.save(user);
    }

    // Activate user
    public User activateUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.APPROVED);

        return userRepository.save(user);
    }

    // Deactivate user
    public User deactivateUser(Long id) {

        User user = getUserOrThrow(id);

        user.setStatus(AccountStatus.INACTIVE);

        return userRepository.save(user);
    }

    // Delete user
    public void deleteUser(Long id) {

        User user = getUserOrThrow(id);

        userRepository.delete(user);
    }

    // Count users
    @Transactional(readOnly = true)
    public long getTotalUsers() {

        return userRepository.count();
    }

    // Internal helper method
    private User getUserOrThrow(Long id) {

        return userRepository.findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found with id: " + id
                        )
                );
    }
}