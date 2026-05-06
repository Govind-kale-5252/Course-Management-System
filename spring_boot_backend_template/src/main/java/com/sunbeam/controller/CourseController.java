package com.sunbeam.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunbeam.dto.CoursePaginatedResponseDto;
import com.sunbeam.dto.CourseRequestDto;
import com.sunbeam.dto.CourseResponseDto;
import com.sunbeam.service.CourseService;

@RestController
@RequestMapping("/course")
@CrossOrigin(origins = "*")
public class CourseController {

    @Autowired
    private CourseService courseService;

    // ============= EXISTING CRUD ENDPOINTS =============
    
    @PostMapping("/add")
    public ResponseEntity<CourseResponseDto> addCourse(@RequestBody CourseRequestDto dto) {
        return ResponseEntity.ok(courseService.addCourse(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseResponseDto> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<CourseResponseDto>> getAllCourses() {
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @PutMapping("/{id}")
    public ResponseEntity<CourseResponseDto> updateCourse(
            @PathVariable Long id,
            @RequestBody CourseRequestDto dto) {
        return ResponseEntity.ok(courseService.updateCourse(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok("Course deleted successfully");
    }

    // ============= ONLY 5 PAGINATION ENDPOINTS =============
    
    /**
     * 1. GET ALL COURSES WITH PAGINATION
     * URL: GET /course/paged?page=0&size=10&sortBy=name&sortDir=ASC
     */
    @GetMapping("/paged")
    public ResponseEntity<CoursePaginatedResponseDto> getAllCoursesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        return ResponseEntity.ok(courseService.getCoursesPaginated(page, size, sortBy, sortDir));
    }

    /**
     * 2. GET COURSES BY TEACHER WITH PAGINATION
     * URL: GET /course/teacher/{teacherId}/paged?page=0&size=10&sortBy=name&sortDir=ASC
     */
    @GetMapping("/teacher/{teacherId}/paged")
    public ResponseEntity<Page<CourseResponseDto>> getCoursesByTeacherPaginated(
            @PathVariable Long teacherId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return ResponseEntity.ok(courseService.getCoursesByTeacher(teacherId, pageable));
    }

    /**
     * 3. GET COURSES BY DEPARTMENT WITH PAGINATION
     * URL: GET /course/department/{deptId}/paged?page=0&size=10&sortBy=name&sortDir=ASC
     */
    @GetMapping("/department/{deptId}/paged")
    public ResponseEntity<Page<CourseResponseDto>> getCoursesByDepartmentPaginated(
            @PathVariable Long deptId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return ResponseEntity.ok(courseService.getCoursesByDepartment(deptId, pageable));
    }

    /**
     * 4. SIMPLE COURSE LIST WITH PAGINATION
     * URL: GET /course/list?page=0&size=10
     */
    @GetMapping("/list")
    public ResponseEntity<CoursePaginatedResponseDto> getCourseList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        return getAllCoursesPaginated(page, size, "name", "ASC");
    }

    /**
     * 5. GET RECENT COURSES (NEWEST FIRST)
     * URL: GET /course/recent?page=0&size=10
     */
    @GetMapping("/recent")
    public ResponseEntity<CoursePaginatedResponseDto> getRecentCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        return getAllCoursesPaginated(page, size, "createdAt", "DESC");
    }
}