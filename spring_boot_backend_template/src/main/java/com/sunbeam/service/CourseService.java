package com.sunbeam.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.sunbeam.dto.CoursePaginatedResponseDto;
import com.sunbeam.dto.CourseRequestDto;
import com.sunbeam.dto.CourseResponseDto;

public interface CourseService {

    // ============= EXISTING CRUD METHODS =============
    CourseResponseDto addCourse(CourseRequestDto dto);
    CourseResponseDto getCourseById(Long id);
    List<CourseResponseDto> getAllCourses();
    CourseResponseDto updateCourse(Long id, CourseRequestDto dto);
    void deleteCourse(Long id);
    
    // ============= ONLY 3 PAGINATION METHODS =============
    Page<CourseResponseDto> getAllCoursesPaginated(Pageable pageable);
    Page<CourseResponseDto> getCoursesByTeacher(Long teacherId, Pageable pageable);
    Page<CourseResponseDto> getCoursesByDepartment(Long deptId, Pageable pageable);
    CoursePaginatedResponseDto getCoursesPaginated(int page, int size, String sortBy, String sortDir);
}