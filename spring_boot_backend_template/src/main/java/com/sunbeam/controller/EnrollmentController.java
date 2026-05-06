package com.sunbeam.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunbeam.dto.EnrollmentPaginatedResponseDto;
import com.sunbeam.dto.EnrollmentRequestDto;
import com.sunbeam.dto.EnrollmentResponseDto;
import com.sunbeam.service.EnrollmentService;

@RestController
@RequestMapping("/enrollment")
@CrossOrigin(origins = "*")
public class EnrollmentController {

    @Autowired
    private EnrollmentService enrollService;

    // ============= EXISTING CRUD ENDPOINTS =============
    
    @PostMapping("/add")
    public ResponseEntity<EnrollmentResponseDto> addEnrollment(@RequestBody EnrollmentRequestDto dto) {
        return ResponseEntity.ok(enrollService.addEnrollment(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EnrollmentResponseDto> getEnrollmentById(@PathVariable Long id) {
        return ResponseEntity.ok(enrollService.getEnrollmentById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<EnrollmentResponseDto>> getAllEnrollments() {
        return ResponseEntity.ok(enrollService.getAllEnrollments());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEnrollment(@PathVariable Long id) {
        enrollService.deleteEnrollment(id);
        return ResponseEntity.ok("Enrollment deleted successfully");
    }

    // ============= ONLY 5 PAGINATION ENDPOINTS =============
    
    /**
     * 1. GET ALL ENROLLMENTS WITH PAGINATION
     * URL: GET /enrollment/paged?page=0&size=10&sortBy=enrolledAt&sortDir=DESC
     */
    @GetMapping("/paged")
    public ResponseEntity<EnrollmentPaginatedResponseDto> getAllEnrollmentsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "enrolledAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        return ResponseEntity.ok(enrollService.getEnrollmentsPaginated(page, size, sortBy, sortDir));
    }

    /**
     * 2. GET ENROLLMENTS BY STUDENT WITH PAGINATION
     * URL: GET /enrollment/student/{studentId}/paged?page=0&size=10&sortBy=enrolledAt&sortDir=DESC
     */
    @GetMapping("/student/{studentId}/paged")
    public ResponseEntity<Page<EnrollmentResponseDto>> getEnrollmentsByStudentPaginated(
            @PathVariable Long studentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "enrolledAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return ResponseEntity.ok(enrollService.getEnrollmentsByStudent(studentId, pageable));
    }

    /**
     * 3. GET ENROLLMENTS BY COURSE WITH PAGINATION
     * URL: GET /enrollment/course/{courseId}/paged?page=0&size=10&sortBy=enrolledAt&sortDir=DESC
     */
    @GetMapping("/course/{courseId}/paged")
    public ResponseEntity<Page<EnrollmentResponseDto>> getEnrollmentsByCoursePaginated(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "enrolledAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return ResponseEntity.ok(enrollService.getEnrollmentsByCourse(courseId, pageable));
    }

    /**
     * 4. SIMPLE ENROLLMENT LIST WITH PAGINATION
     * URL: GET /enrollment/list?page=0&size=10
     */
    @GetMapping("/list")
    public ResponseEntity<EnrollmentPaginatedResponseDto> getEnrollmentList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        return getAllEnrollmentsPaginated(page, size, "enrolledAt", "DESC");
    }

    /**
     * 5. GET RECENT ENROLLMENTS (NEWEST FIRST)
     * URL: GET /enrollment/recent?page=0&size=10
     */
    @GetMapping("/recent")
    public ResponseEntity<EnrollmentPaginatedResponseDto> getRecentEnrollments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        return getAllEnrollmentsPaginated(page, size, "enrolledAt", "DESC");
    }
}