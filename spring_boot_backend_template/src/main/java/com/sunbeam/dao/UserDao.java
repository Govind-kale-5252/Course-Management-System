package com.sunbeam.dao;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.sunbeam.entities.User;

@Repository
public interface UserDao extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    
    boolean existsByEmail(String email);
    boolean existsByMobile(String mobile);
 
    @SuppressWarnings("null")
	Page<User> findAll(Pageable pageable);
    
    @EntityGraph(attributePaths = {"role", "department"})
    @Query("SELECT u FROM User u WHERE u.role.roleName = :roleName")
    Page<User> findByRoleName(@Param("roleName") String roleName, Pageable pageable);
    
    @EntityGraph(attributePaths = {"role", "department"})
    Page<User> findByDepartmentDeptId(Long deptId, Pageable pageable);
    
    @EntityGraph(attributePaths = {"role", "department"})
    Page<User> findByStatus(String status, Pageable pageable);
    
    @EntityGraph(attributePaths = {"role", "department"})
    Page<User> findByGender(String gender, Pageable pageable);
}