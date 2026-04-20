package com.smartqueue.service;

import com.smartqueue.dto.response.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse getUserById(Long id);
    UserResponse getUserByUsername(String username);
    List<UserResponse> getAllUsers();
    void deleteUser(Long id);
}
