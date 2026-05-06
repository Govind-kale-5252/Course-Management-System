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
import com.sunbeam.dao.DepartmentDao;
import com.sunbeam.dao.UserDao;
import com.sunbeam.dto.CoursePaginatedResponseDto;
import com.sunbeam.dto.CourseRequestDto;
import com.sunbeam.dto.CourseResponseDto;
import com.sunbeam.entities.Course;
import com.sunbeam.entities.Department;
import com.sunbeam.entities.User;
import com.sunbeam.exceptions.DuplicateResourceException;
import com.sunbeam.exceptions.ResourceNotFoundException;
import com.sunbeam.exceptions.ValidationException;
import com.sunbeam.service.CourseService;

@Service
@Transactional
public class CourseServiceImpl implements CourseService {

    @Autowired
    private CourseDao courseDao;

    @Autowired
    private UserDao userDao;

    @Autowired
    private DepartmentDao departmentDao;

    // ============= EXISTING CRUD METHODS =============
    
    @Override
    public CourseResponseDto addCourse(CourseRequestDto dto) {
        if (dto.getCode() == null || dto.getCode().isBlank()) {
            throw new ValidationException("Course code is required");
        }
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new ValidationException("Course name is required");
        }
        if (dto.getTeacherId() == null) {
            throw new ValidationException("Teacher ID is required");
        }
        if (dto.getDepartmentId() == null) {
            throw new ValidationException("Department ID is required");
        }

        if (courseDao.existsByCode(dto.getCode())) {
            throw new DuplicateResourceException("Course code already exists: " + dto.getCode());
        }

        User teacher = userDao.findById(dto.getTeacherId())
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with ID: " + dto.getTeacherId()));

        Department dept = departmentDao.findById(dto.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + dto.getDepartmentId()));

        Course course = new Course();
        course.setCode(dto.getCode());
        course.setName(dto.getName());
        course.setTeacher(teacher);
        course.setDepartment(dept);

        course = courseDao.save(course);
        return convertToDto(course);
    }

    @Override
    public CourseResponseDto getCourseById(Long id) {
        Course course = courseDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + id));
        return convertToDto(course);
    }

    @Override
    public List<CourseResponseDto> getAllCourses() {
        List<Course> courses = courseDao.findAll();
        List<CourseResponseDto> list = new ArrayList<>();
        for (Course course : courses) {
            list.add(convertToDto(course));
        }
        return list;
    }

    @Override
    public CourseResponseDto updateCourse(Long id, CourseRequestDto dto) {
        Course course = courseDao.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID: " + id));

        if (dto.getCode() != null && !dto.getCode().isBlank()) {
            if (!dto.getCode().equals(course.getCode()) && 
                courseDao.existsByCode(dto.getCode())) {
                throw new DuplicateResourceException("Course code already exists: " + dto.getCode());
            }
            course.setCode(dto.getCode());
        }

        if (dto.getName() != null && !dto.getName().isBlank()) {
            course.setName(dto.getName());
        }

        if (dto.getTeacherId() != null) {
            User teacher = userDao.findById(dto.getTeacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with ID: " + dto.getTeacherId()));
            course.setTeacher(teacher);
        }

        if (dto.getDepartmentId() != null) {
            Department dept = departmentDao.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + dto.getDepartmentId()));
            course.setDepartment(dept);
        }

        course = courseDao.save(course);
        return convertToDto(course);
    }

    @Override
    public void deleteCourse(Long id) {
        if (!courseDao.existsById(id)) {
            throw new ResourceNotFoundException("Course not found with ID: " + id);
        }
        courseDao.deleteById(id);
    }

    // ============= ONLY 4 PAGINATION METHODS =============
    
    @Override
    public Page<CourseResponseDto> getAllCoursesPaginated(Pageable pageable) {
        Page<Course> coursePage = courseDao.findAll(pageable);
        return coursePage.map(this::convertToDto);
    }

    @Override
    public Page<CourseResponseDto> getCoursesByTeacher(Long teacherId, Pageable pageable) {
        Page<Course> coursePage = courseDao.findByTeacherUserId(teacherId, pageable);
        return coursePage.map(this::convertToDto);
    }

    @Override
    public Page<CourseResponseDto> getCoursesByDepartment(Long deptId, Pageable pageable) {
        Page<Course> coursePage = courseDao.findByDepartmentDeptId(deptId, pageable);
        return coursePage.map(this::convertToDto);
    }

    @Override
    public CoursePaginatedResponseDto getCoursesPaginated(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("ASC") 
                ? Sort.by(sortBy).ascending() 
                : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Course> coursePage = courseDao.findAll(pageable);
        
        Page<CourseResponseDto> dtoPage = coursePage.map(this::convertToDto);
        return new CoursePaginatedResponseDto(dtoPage);
    }

    // ============= HELPER METHOD =============
    
    private CourseResponseDto convertToDto(Course course) {
        CourseResponseDto dto = new CourseResponseDto();
        dto.setCourseId(course.getCourseId());
        dto.setCode(course.getCode());
        dto.setName(course.getName());
        dto.setCreatedAt(course.getCreatedAt());

        if (course.getTeacher() != null) {
            dto.setTeacherId(course.getTeacher().getUserId());
            dto.setTeacherName(course.getTeacher().getName());
        }

        if (course.getDepartment() != null) {
            dto.setDepartmentId(course.getDepartment().getDeptId());
            dto.setDepartmentName(course.getDepartment().getDeptName());
        }

        return dto;
    }
}