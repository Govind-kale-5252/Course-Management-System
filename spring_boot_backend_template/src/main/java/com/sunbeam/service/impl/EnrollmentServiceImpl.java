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

import com.sunbeam.dao.CourseDao;
import com.sunbeam.dao.EnrollmentDao;
import com.sunbeam.dao.UserDao;
import com.sunbeam.dto.EnrollmentPaginatedResponseDto;
import com.sunbeam.dto.EnrollmentRequestDto;
import com.sunbeam.dto.EnrollmentResponseDto;
import com.sunbeam.entities.Course;
import com.sunbeam.entities.Enrollment;
import com.sunbeam.entities.User;
import com.sunbeam.exceptions.DuplicateResourceException;
import com.sunbeam.exceptions.ResourceNotFoundException;
import com.sunbeam.exceptions.ValidationException;
import com.sunbeam.service.EnrollmentService;

@Service
@Transactional
public class EnrollmentServiceImpl implements EnrollmentService {

    @Autowired
    private EnrollmentDao enrollmentDao;

    @Autowired
    private UserDao userDao;

    @Autowired
    private CourseDao courseDao;

    // ============= EXISTING CRUD METHODS =============
    
    @Override
    public EnrollmentResponseDto addEnrollment(EnrollmentRequestDto dto) {
        if (dto.getStudentId() == null) {
            throw new ValidationException("Student ID is required");
        }
        if (dto.getCourseId() == null) {
            throw new ValidationException("Course ID is required");
        }

        User student = userDao.findById(dto.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + dto.getStudentId()));

        Course course = courseDao.findById(dto.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + dto.getCourseId()));

        if (enrollmentDao.existsByStudentUserIdAndCourseCourseId(dto.getStudentId(), dto.getCourseId())) {
            throw new DuplicateResourceException("Student is already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);

        enrollment = enrollmentDao.save(enrollment);
        return convertToDto(enrollment);
    }

    @Override
    public EnrollmentResponseDto getEnrollmentById(Long id) {
        Enrollment enrollment = enrollmentDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with ID: " + id));
        return convertToDto(enrollment);
    }

    @Override
    public List<EnrollmentResponseDto> getAllEnrollments() {
        List<Enrollment> list = enrollmentDao.findAll();
        List<EnrollmentResponseDto> responseList = new ArrayList<>();
        for (Enrollment e : list) {
            responseList.add(convertToDto(e));
        }
        return responseList;
    }

    @Override
    public void deleteEnrollment(Long id) {
        if (!enrollmentDao.existsById(id)) {
            throw new ResourceNotFoundException("Enrollment not found with ID: " + id);
        }
        enrollmentDao.deleteById(id);
    }

    // ============= ONLY 4 PAGINATION METHODS =============
    
    @Override
    public Page<EnrollmentResponseDto> getAllEnrollmentsPaginated(Pageable pageable) {
        Page<Enrollment> enrollmentPage = enrollmentDao.findAll(pageable);
        return enrollmentPage.map(this::convertToDto);
    }

    @Override
    public Page<EnrollmentResponseDto> getEnrollmentsByStudent(Long studentId, Pageable pageable) {
        Page<Enrollment> enrollmentPage = enrollmentDao.findByStudentUserId(studentId, pageable);
        return enrollmentPage.map(this::convertToDto);
    }

    @Override
    public Page<EnrollmentResponseDto> getEnrollmentsByCourse(Long courseId, Pageable pageable) {
        Page<Enrollment> enrollmentPage = enrollmentDao.findByCourseCourseId(courseId, pageable);
        return enrollmentPage.map(this::convertToDto);
    }

    @Override
    public EnrollmentPaginatedResponseDto getEnrollmentsPaginated(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Enrollment> enrollmentPage = enrollmentDao.findAll(pageable);
        
        Page<EnrollmentResponseDto> dtoPage = enrollmentPage.map(this::convertToDto);
        return new EnrollmentPaginatedResponseDto(dtoPage);
    }

    // ============= HELPER METHOD =============
    
    private EnrollmentResponseDto convertToDto(Enrollment enrollment) {
        EnrollmentResponseDto dto = new EnrollmentResponseDto();
        dto.setEnrollId(enrollment.getEnrollId());
        dto.setEnrolledAt(enrollment.getEnrolledAt());

        if (enrollment.getStudent() != null) {
            dto.setStudentId(enrollment.getStudent().getUserId());
            dto.setStudentName(enrollment.getStudent().getName());
        }

        if (enrollment.getCourse() != null) {
            dto.setCourseId(enrollment.getCourse().getCourseId());
            dto.setCourseName(enrollment.getCourse().getName());
        }

        return dto;
    }
}