package com.sunbeam.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunbeam.config.JwtUtil;
import com.sunbeam.dao.DepartmentDao;
import com.sunbeam.dao.RoleDao;
import com.sunbeam.dao.UserDao;
import com.sunbeam.dto.LoginRequestDto;
import com.sunbeam.dto.LoginResponseDto;
import com.sunbeam.dto.UserDto;
import com.sunbeam.dto.UserResponseDto;
import com.sunbeam.entities.Department;
import com.sunbeam.entities.Role;
import com.sunbeam.entities.User;
import com.sunbeam.exceptions.DuplicateResourceException;
import com.sunbeam.exceptions.ResourceNotFoundException;
import com.sunbeam.exceptions.ValidationException;
import com.sunbeam.service.AuthService;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserDao userDao;
    
    @Autowired
    private RoleDao roleDao;

    @Autowired
    private DepartmentDao departmentDao;
    
    @Autowired
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public LoginResponseDto login(LoginRequestDto dto) {
        // Validate inputs
        if (dto.getEmail() == null || dto.getEmail().isBlank()) {
            throw new ValidationException("Email is required");
        }
        if (dto.getPassword() == null || dto.getPassword().isBlank()) {
            throw new ValidationException("Password is required");
        }

        try {
            // Authenticate user
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword())
            );
            
            SecurityContextHolder.getContext().setAuthentication(authentication);
            
            // Get user details
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            
            // Generate JWT token
            String token = jwtUtil.generateToken(userDetails);
            
            // Get user entity for additional details
            User user = userDao.findByEmail(dto.getEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            
            LoginResponseDto resp = new LoginResponseDto();
            resp.setUserId(user.getUserId());
            resp.setName(user.getName());
            resp.setEmail(user.getEmail());
            resp.setRoleName(user.getRole().getRoleName());
            resp.setToken(token);
            
            return resp;
            
        } catch (Exception e) {
            throw new ValidationException("Invalid email or password");
        }
    }

    @Override
    public UserResponseDto Register(UserDto userDto) {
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
        // Encode password before saving
        user.setPassword(passwordEncoder.encode(userDto.getPassword()));
        user.setDateOfBirth(userDto.getDateOfBirth());
        user.setGender(userDto.getGender());
        user.setMobile(userDto.getMobile());
        user.setLocation(userDto.getLocation());
        user.setStatus(userDto.getStatus());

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

        // Convert to response DTO
        UserResponseDto dto = new UserResponseDto();
        dto.setUserId(savedUser.getUserId());
        dto.setName(savedUser.getName());
        dto.setEmail(savedUser.getEmail());
        dto.setDateOfBirth(savedUser.getDateOfBirth());
        dto.setGender(savedUser.getGender());
        dto.setMobile(savedUser.getMobile());
        dto.setLocation(savedUser.getLocation());
        dto.setStatus(savedUser.getStatus());

        if (savedUser.getRole() != null) {
            dto.setRoleId(savedUser.getRole().getRoleId());
            dto.setRoleName(savedUser.getRole().getRoleName());
        }

        if (savedUser.getDepartment() != null) {
            dto.setDeptId(savedUser.getDepartment().getDeptId());
            dto.setDeptName(savedUser.getDepartment().getDeptName());
        }

        return dto;
    }
}