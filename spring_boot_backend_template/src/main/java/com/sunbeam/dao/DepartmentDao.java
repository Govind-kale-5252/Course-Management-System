package com.sunbeam.dao;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunbeam.entities.Department;

@Repository
public interface DepartmentDao extends JpaRepository<Department, Long>{

	Optional<Department> findByDeptName(String deptName);
	
	boolean existsByDeptName(String deptName);
	
	@SuppressWarnings("null")
	Page<Department> findAll(Pageable pageable);
	
	Page<Department> findByDeptNameContainingIgnoreCase(String deptName, Pageable pageable);

}
