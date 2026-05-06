package com.sunbeam.dao;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunbeam.entities.Course;

@SuppressWarnings("unused")
@Repository
public interface CourseDao extends JpaRepository<Course, Long> {

    boolean existsByCode(String code);
    
    @SuppressWarnings("null")
	Optional<Course> findById(Long id);
  
    @SuppressWarnings("null")
	Page<Course> findAll(Pageable pageable);
 
    Page<Course> findByTeacherUserId(Long teacherId, Pageable pageable);
    
    Page<Course> findByDepartmentDeptId(Long deptId, Pageable pageable);
    
}