package com.sunbeam.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.sunbeam.dto.EnrollmentPaginatedResponseDto;
import com.sunbeam.dto.EnrollmentRequestDto;
import com.sunbeam.dto.EnrollmentResponseDto;

public interface EnrollmentService {

    // ============= EXISTING CRUD METHODS =============
    EnrollmentResponseDto addEnrollment(EnrollmentRequestDto dto);
    EnrollmentResponseDto getEnrollmentById(Long id);
    List<EnrollmentResponseDto> getAllEnrollments();
    void deleteEnrollment(Long id);
    
    // ============= ONLY 4 PAGINATION METHODS =============
    Page<EnrollmentResponseDto> getAllEnrollmentsPaginated(Pageable pageable);
    Page<EnrollmentResponseDto> getEnrollmentsByStudent(Long studentId, Pageable pageable);
    Page<EnrollmentResponseDto> getEnrollmentsByCourse(Long courseId, Pageable pageable);
    EnrollmentPaginatedResponseDto getEnrollmentsPaginated(int page, int size, String sortBy, String sortDir);
}