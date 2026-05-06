package com.sunbeam.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.sunbeam.dto.UserDto;
import com.sunbeam.dto.UserPaginatedResponseDto;
import com.sunbeam.dto.UserResponseDto;

public interface UserService {
    
    UserResponseDto addUser(UserDto userDto);

    UserResponseDto getUserById(Long userId);

    List<UserResponseDto> getAllUsers();
    
    List<UserResponseDto> getAllTeachers();
    
    List<UserResponseDto> getAllStudents();

    UserResponseDto updateUser(Long userId, UserDto dto);

    void deleteUser(Long userId);

    UserResponseDto searchUser(String email, String mobile);
 
    Page<UserResponseDto> getAllUsersPaginated(Pageable pageable);
    
    Page<UserResponseDto> getUsersByRole(String roleName, Pageable pageable);
    
    UserPaginatedResponseDto getUsersPaginated(int page, int size, String sortBy, String sortDir);
    
}