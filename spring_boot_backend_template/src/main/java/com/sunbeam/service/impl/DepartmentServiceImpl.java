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

import com.sunbeam.dao.DepartmentDao;
import com.sunbeam.dto.DepartmentPaginatedResponseDto;
import com.sunbeam.dto.DepartmentRequestDto;
import com.sunbeam.dto.DepartmentResponseDto;
import com.sunbeam.entities.Department;
import com.sunbeam.exceptions.DuplicateResourceException;
import com.sunbeam.exceptions.ResourceNotFoundException;
import com.sunbeam.exceptions.ValidationException;
import com.sunbeam.service.DepartmentService;

@Service
@Transactional
public class DepartmentServiceImpl implements DepartmentService {

    @Autowired
    private DepartmentDao departmentDao;

    @Override
    public DepartmentResponseDto addDepartment(DepartmentRequestDto dto) {
        // Validate department name
        if (dto.getDeptName() == null || dto.getDeptName().isBlank()) {
            throw new ValidationException("Department name is required");
        }
        
        // Check for duplicate department name
        if (departmentDao.existsByDeptName(dto.getDeptName())) {
            throw new DuplicateResourceException("Department name already exists: " + dto.getDeptName());
        }

        Department dept = new Department();
        dept.setDeptName(dto.getDeptName());

        dept = departmentDao.save(dept);

        return convertToDto(dept);
    }

    @Override
    public DepartmentResponseDto getDepartmentById(Long id) {
        Department dept = departmentDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));

        return convertToDto(dept);
    }

    @Override
    public List<DepartmentResponseDto> getAllDepartments() {
        List<Department> depts = departmentDao.findAll();
        List<DepartmentResponseDto> list = new ArrayList<>();

        for (Department dept : depts) {
            list.add(convertToDto(dept));
        }

        return list;
    }

    @Override
    public DepartmentResponseDto updateDepartment(Long id, DepartmentRequestDto dto) {
        Department dept = departmentDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));

        if (dto.getDeptName() != null && !dto.getDeptName().isBlank()) {
            // Check for duplicate department name (excluding current)
            if (!dto.getDeptName().equals(dept.getDeptName()) && 
                departmentDao.existsByDeptName(dto.getDeptName())) {
                throw new DuplicateResourceException("Department name already exists: " + dto.getDeptName());
            }
            dept.setDeptName(dto.getDeptName());
        }

        dept = departmentDao.save(dept);

        return convertToDto(dept);
    }

    @Override
    public void deleteDepartment(Long id) {
        if (!departmentDao.existsById(id)) {
            throw new ResourceNotFoundException("Department not found with ID: " + id);
        }
        departmentDao.deleteById(id);
    }

    // ============= NEW PAGINATION METHODS =============
    
    @Override
    public Page<DepartmentResponseDto> getAllDepartmentsPaginated(Pageable pageable) {
        Page<Department> deptPage = departmentDao.findAll(pageable);
        return deptPage.map(this::convertToDto);
    }

    @Override
    public DepartmentPaginatedResponseDto getAllDepartmentsPaginated(int page, int size, String sortBy, String sortDir) {
        // Create sort object
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        
        // Create pageable object
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Get paginated data from database
        Page<Department> deptPage = departmentDao.findAll(pageable);
        
        // Convert to DTO page
        Page<DepartmentResponseDto> dtoPage = deptPage.map(this::convertToDto);
        
        // Return custom paginated response
        return new DepartmentPaginatedResponseDto(dtoPage);
    }

    @Override
    public Page<DepartmentResponseDto> searchDepartments(String keyword, Pageable pageable) {
        Page<Department> deptPage = departmentDao.findByDeptNameContainingIgnoreCase(keyword, pageable);
        return deptPage.map(this::convertToDto);
    }

    // ============= HELPER METHOD =============
    
    private DepartmentResponseDto convertToDto(Department dept) {
        DepartmentResponseDto response = new DepartmentResponseDto();
        response.setDeptId(dept.getDeptId());
        response.setDeptName(dept.getDeptName());
        response.setCreatedAt(dept.getCreatedAt());
        return response;
    }
}