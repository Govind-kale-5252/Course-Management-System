package com.sunbeam.service.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunbeam.dao.RoleDao;
import com.sunbeam.dto.RolePaginatedResponseDto;
import com.sunbeam.dto.RoleRequestDto;
import com.sunbeam.dto.RoleResponseDto;
import com.sunbeam.entities.Role;
import com.sunbeam.exceptions.DuplicateResourceException;
import com.sunbeam.exceptions.ResourceNotFoundException;
import com.sunbeam.exceptions.ValidationException;
import com.sunbeam.service.RoleService;

@Service
@Transactional
public class RoleServiceImpl implements RoleService {

    @Autowired
    private RoleDao roleDao;

    @Override
    public RoleResponseDto addRole(RoleRequestDto dto) {
        // Validate role name
        if (dto.getRoleName() == null || dto.getRoleName().isBlank()) {
            throw new ValidationException("Role name is required");
        }
        
        // Check for duplicate role name
        if (roleDao.existsByRoleName(dto.getRoleName())) {
            throw new DuplicateResourceException("Role name already exists: " + dto.getRoleName());
        }

        Role role = new Role();
        role.setRoleName(dto.getRoleName());
        role = roleDao.save(role);

        return convertToDto(role);
    }

    @Override
    public RoleResponseDto getRoleById(Long id) {
        Role role = roleDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with ID: " + id));
        return convertToDto(role);
    }

    @Override
    public List<RoleResponseDto> getAllRoles() {
        List<Role> roles = roleDao.findAll();
        List<RoleResponseDto> list = new ArrayList<>();

        for (Role role : roles) {
            list.add(convertToDto(role));
        }
        return list;
    }

    @Override
    public RoleResponseDto updateRole(Long id, RoleRequestDto dto) {
        Role role = roleDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with ID: " + id));

        // Update role name if provided
        if (dto.getRoleName() != null && !dto.getRoleName().isBlank()) {
            // Check if new role name already exists (excluding current role)
            if (!dto.getRoleName().equals(role.getRoleName()) && 
                roleDao.existsByRoleName(dto.getRoleName())) {
                throw new DuplicateResourceException("Role name already exists: " + dto.getRoleName());
            }
            role.setRoleName(dto.getRoleName());
        }

        role = roleDao.save(role);
        return convertToDto(role);
    }

    @Override
    public void deleteRole(Long id) {
        if (!roleDao.existsById(id)) {
            throw new ResourceNotFoundException("Role not found with ID: " + id);
        }
        roleDao.deleteById(id);
    }

    // ============= NEW PAGINATION METHODS =============
    
    @Override
    public Page<RoleResponseDto> getAllRolesPaginated(Pageable pageable) {
        Page<Role> rolePage = roleDao.findAll(pageable);
        return rolePage.map(this::convertToDto);
    }

    @Override
    public RolePaginatedResponseDto getAllRolesPaginated(int page, int size, String sortBy, String sortDir) {
        // Create sort object
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        
        // Create pageable object
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Get paginated data from database
        Page<Role> rolePage = roleDao.findAll(pageable);
        
        // Convert to DTO page
        Page<RoleResponseDto> dtoPage = rolePage.map(this::convertToDto);
        
        // Return custom paginated response
        return new RolePaginatedResponseDto(dtoPage);
    }

    @Override
    public Page<RoleResponseDto> searchRoles(String keyword, Pageable pageable) {
        Page<Role> rolePage = roleDao.findByRoleNameContainingIgnoreCase(keyword, pageable);
        return rolePage.map(this::convertToDto);
    }

    // ============= HELPER METHOD =============
    
    private RoleResponseDto convertToDto(Role role) {
        RoleResponseDto response = new RoleResponseDto();
        response.setRoleId(role.getRoleId());
        response.setRoleName(role.getRoleName());
        response.setCreatedAt(role.getCreatedAt());
        return response;
    }
}