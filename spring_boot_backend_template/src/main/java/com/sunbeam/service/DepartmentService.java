package com.sunbeam.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.sunbeam.dto.DepartmentPaginatedResponseDto;
import com.sunbeam.dto.DepartmentRequestDto;
import com.sunbeam.dto.DepartmentResponseDto;

public interface DepartmentService {

    DepartmentResponseDto addDepartment(DepartmentRequestDto dto);

    DepartmentResponseDto getDepartmentById(Long id);

    List<DepartmentResponseDto> getAllDepartments();

    DepartmentResponseDto updateDepartment(Long id, DepartmentRequestDto dto);

    void deleteDepartment(Long id);
    
    Page<DepartmentResponseDto> getAllDepartmentsPaginated(Pageable pageable);
    
    DepartmentPaginatedResponseDto getAllDepartmentsPaginated(int page, int size, String sortBy, String sortDir);
    
    Page<DepartmentResponseDto> searchDepartments(String keyword, Pageable pageable);
}