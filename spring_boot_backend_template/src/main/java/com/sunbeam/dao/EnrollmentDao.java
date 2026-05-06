package com.sunbeam.dao;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunbeam.entities.Enrollment;

@Repository
public interface EnrollmentDao extends JpaRepository<Enrollment, Long> {

    boolean existsByStudentUserIdAndCourseCourseId(Long studentId, Long courseId);
 
    @SuppressWarnings("null")
	Optional<Enrollment> findById(Long id);
 
    @SuppressWarnings("null")
	Page<Enrollment> findAll(Pageable pageable);
  
    Page<Enrollment> findByStudentUserId(Long studentId, Pageable pageable);
 
    Page<Enrollment> findByCourseCourseId(Long courseId, Pageable pageable);
}