package com.sunbeam.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.sunbeam.dto.RolePaginatedResponseDto;
import com.sunbeam.dto.RoleRequestDto;
import com.sunbeam.dto.RoleResponseDto;

public interface RoleService {

    RoleResponseDto addRole(RoleRequestDto dto);

    RoleResponseDto getRoleById(Long id);

    List<RoleResponseDto> getAllRoles();

    RoleResponseDto updateRole(Long id, RoleRequestDto dto);

    void deleteRole(Long id);
    
    Page<RoleResponseDto> getAllRolesPaginated(Pageable pageable);
    
    RolePaginatedResponseDto getAllRolesPaginated(int page, int size, String sortBy, String sortDir);
    
    Page<RoleResponseDto> searchRoles(String keyword, Pageable pageable);
}