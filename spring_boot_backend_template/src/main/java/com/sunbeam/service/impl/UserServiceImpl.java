package com.sunbeam.service.impl;

import java.util.List;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunbeam.dao.UserDao;
import com.sunbeam.dao.RoleDao;
import com.sunbeam.dao.DepartmentDao;
import com.sunbeam.dto.*;
import com.sunbeam.entities.User;
import com.sunbeam.entities.Role;
import com.sunbeam.entities.Department;
import com.sunbeam.exceptions.DuplicateResourceException;
import com.sunbeam.exceptions.ResourceNotFoundException;
import com.sunbeam.exceptions.ValidationException;
import com.sunbeam.service.UserService;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    @Autowired
    private UserDao userDao;
    
    @Autowired
    private RoleDao roleDao;
    
    @Autowired
    private DepartmentDao departmentDao;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    // ============= EXISTING CRUD METHODS (KEEP AS IS) =============
    
    @Override
    public UserResponseDto addUser(UserDto userDto) {
        // Validate required fields
        if (userDto.getEmail() == null || userDto.getEmail().isBlank()) {
            throw new ValidationException("Email is required");
        }
        if (userDto.getMobile() == null || userDto.getMobile().isBlank()) {
            throw new ValidationException("Mobile number is required");
        }
        if (userDto.getPassword() == null || userDto.getPassword().isBlank()) {
            throw new ValidationException("Password is required");
        }
        if (userDto.getName() == null || userDto.getName().isBlank()) {
            throw new ValidationException("Name is required");
        }

        // Check for duplicate email
        if (userDao.existsByEmail(userDto.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + userDto.getEmail());
        }

        // Check for duplicate mobile
        if (userDao.existsByMobile(userDto.getMobile())) {
            throw new DuplicateResourceException("Mobile number already exists: " + userDto.getMobile());
        }

        User user = new User();
        user.setName(userDto.getName());
        user.setEmail(userDto.getEmail());
        user.setPassword(passwordEncoder.encode(userDto.getPassword()));
        user.setDateOfBirth(userDto.getDateOfBirth());
        user.setGender(userDto.getGender());
        user.setMobile(userDto.getMobile());
        user.setLocation(userDto.getLocation());
        user.setStatus(userDto.getStatus() != null ? userDto.getStatus() : "ACTIVE");

        if (userDto.getRoleId() != null) {
            Role role = roleDao.findById(userDto.getRoleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found with ID: " + userDto.getRoleId()));
            user.setRole(role);
        }

        if (userDto.getDeptId() != null) {
            Department dept = departmentDao.findById(userDto.getDeptId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + userDto.getDeptId()));
            user.setDepartment(dept);
        }

        User savedUser = userDao.save(user);
        return convertToDto(savedUser);
    }

    @Override
    public UserResponseDto getUserById(Long userId) {
        User user = userDao.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        return convertToDto(user);
    }

    @Override
    public List<UserResponseDto> getAllUsers() {
        List<User> users = userDao.findAll();
        List<UserResponseDto> list = new ArrayList<>();
        for (User user : users) {
            list.add(convertToDto(user));
        }
        return list;
    }

    @Override
    public List<UserResponseDto> getAllTeachers() {
        List<User> users = userDao.findAll();
        List<UserResponseDto> list = new ArrayList<>();
        for (User user : users) {
            if (user.getRole() != null && "TEACHER".equals(user.getRole().getRoleName())) {
                list.add(convertToDto(user));
            }
        }
        return list;
    }

    @Override
    public List<UserResponseDto> getAllStudents() {
        List<User> users = userDao.findAll();
        List<UserResponseDto> list = new ArrayList<>();
        for (User user : users) {
            if (user.getRole() != null && "STUDENT".equals(user.getRole().getRoleName())) {
                list.add(convertToDto(user));
            }
        }
        return list;
    }

    @Override
    public UserResponseDto updateUser(Long userId, UserDto dto) {
        User user = userDao.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        if (dto.getName() != null && !dto.getName().isBlank()) {
            user.setName(dto.getName());
        }
        
        if (dto.getMobile() != null && !dto.getMobile().isBlank()) {
            if (!dto.getMobile().equals(user.getMobile()) && 
                userDao.existsByMobile(dto.getMobile())) {
                throw new ValidationException("Mobile number already exists");
            }
            user.setMobile(dto.getMobile());
        }
        
        if (dto.getLocation() != null && !dto.getLocation().isBlank()) {
            user.setLocation(dto.getLocation());
        }
        
        if (dto.getDateOfBirth() != null) {
            user.setDateOfBirth(dto.getDateOfBirth());
        }
        
        if (dto.getGender() != null && !dto.getGender().isBlank()) {
            user.setGender(dto.getGender());
        }
        
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            user.setStatus(dto.getStatus());
        }

        return convertToDto(user);
    }

    @Override
    public void deleteUser(Long userId) {
        if (!userDao.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with ID: " + userId);
        }
        userDao.deleteById(userId);
    }

    @Override
    public UserResponseDto searchUser(String email, String mobile) {
        User user = userDao.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return convertToDto(user);
    }

    // ============= NEW PAGINATION METHODS - SIMPLE =============
    
    @Override
    public Page<UserResponseDto> getAllUsersPaginated(Pageable pageable) {
        Page<User> userPage = userDao.findAll(pageable);
        return userPage.map(this::convertToDto);
    }

    @Override
    public Page<UserResponseDto> getUsersByRole(String roleName, Pageable pageable) {
        Page<User> userPage = userDao.findByRoleName(roleName, pageable);
        return userPage.map(this::convertToDto);
    }

    @Override
    public UserPaginatedResponseDto getUsersPaginated(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> userPage = userDao.findAll(pageable);
        
        Page<UserResponseDto> dtoPage = userPage.map(this::convertToDto);
        return new UserPaginatedResponseDto(dtoPage);
    }

    // ============= HELPER METHOD =============
    
    private UserResponseDto convertToDto(User user) {
        UserResponseDto dto = new UserResponseDto();
        dto.setUserId(user.getUserId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setDateOfBirth(user.getDateOfBirth());
        dto.setGender(user.getGender());
        dto.setMobile(user.getMobile());
        dto.setLocation(user.getLocation());
        dto.setStatus(user.getStatus());
        dto.setCreatedAt(user.getCreatedAt());

        if (user.getRole() != null) {
            dto.setRoleId(user.getRole().getRoleId());
            dto.setRoleName(user.getRole().getRoleName());
        }

        if (user.getDepartment() != null) {
            dto.setDeptId(user.getDepartment().getDeptId());
            dto.setDeptName(user.getDepartment().getDeptName());
        }

        return dto;
    }
}