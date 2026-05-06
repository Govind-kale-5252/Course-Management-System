package com.sunbeam.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunbeam.dto.DepartmentPaginatedResponseDto;
import com.sunbeam.dto.DepartmentRequestDto;
import com.sunbeam.dto.DepartmentResponseDto;
import com.sunbeam.service.DepartmentService;

@RestController
@RequestMapping("/department")
@CrossOrigin(origins = "*")
public class DepartmentController {

    @Autowired
    private DepartmentService departmentService;

    // Existing endpoints (KEEP AS IS)
    @PostMapping("/add")
    public ResponseEntity<DepartmentResponseDto> addDepartment(@RequestBody DepartmentRequestDto dto) {
        DepartmentResponseDto response = departmentService.addDepartment(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponseDto> getDepartment(@PathVariable Long id) {
        return ResponseEntity.ok(departmentService.getDepartmentById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<DepartmentResponseDto>> getAllDepartments() {
        return ResponseEntity.ok(departmentService.getAllDepartments());
    }

    @PutMapping("/{id}")
    public ResponseEntity<DepartmentResponseDto> updateDepartment(
            @PathVariable Long id,
            @RequestBody DepartmentRequestDto dto) {
        return ResponseEntity.ok(departmentService.updateDepartment(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteDepartment(@PathVariable Long id) {
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok("Department Deleted Successfully");
    }

    // ============= NEW PAGINATION ENDPOINTS =============
    
 
    @GetMapping("/paged")
    public ResponseEntity<DepartmentPaginatedResponseDto> getAllDepartmentsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "deptName") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        DepartmentPaginatedResponseDto response = departmentService.getAllDepartmentsPaginated(page, size, sortBy, sortDir);
        return ResponseEntity.ok(response);
    }

 
    @GetMapping("/pageable")
    public ResponseEntity<Page<DepartmentResponseDto>> getAllDepartmentsPageable(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "deptName") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<DepartmentResponseDto> response = departmentService.getAllDepartmentsPaginated(pageable);
        return ResponseEntity.ok(response);
    }

  
    @GetMapping("/search")
    public ResponseEntity<Page<DepartmentResponseDto>> searchDepartments(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "deptName") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<DepartmentResponseDto> response = departmentService.searchDepartments(keyword, pageable);
        return ResponseEntity.ok(response);
    }
 
    @GetMapping("/list")
    public ResponseEntity<DepartmentPaginatedResponseDto> getDepartmentList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        // Default sort by deptName ascending
        return getAllDepartmentsPaginated(page, size, "deptName", "ASC");
    }

 
    @GetMapping("/recent")
    public ResponseEntity<DepartmentPaginatedResponseDto> getRecentDepartments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        
        return getAllDepartmentsPaginated(page, size, "createdAt", "DESC");
    }

 
    @GetMapping("/summary")
    public ResponseEntity<DepartmentPaginatedResponseDto> getDepartmentSummary(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        return getAllDepartmentsPaginated(page, size, "deptName", "ASC");
    }
}