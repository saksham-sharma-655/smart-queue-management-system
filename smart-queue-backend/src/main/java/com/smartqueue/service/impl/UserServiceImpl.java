package com.smartqueue.service.impl;

import com.smartqueue.dto.response.UserResponse;
import com.smartqueue.entity.User;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.UserRepository;
import com.smartqueue.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserResponse getUserById(Long id) {
        return mapToResponse(userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User", id)));
    }

    @Override
    public UserResponse getUserByUsername(String username) {
        return mapToResponse(userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username)));
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User", id));
        userRepository.delete(user);
    }

    private UserResponse mapToResponse(User user) {
        List<String> roles = user.getRoles().stream()
            .map(r -> r.getName().name())
            .collect(Collectors.toList());
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(),
            user.getFullName(), user.getPhoneNumber(), roles, user.getCreatedAt());
    }
}
