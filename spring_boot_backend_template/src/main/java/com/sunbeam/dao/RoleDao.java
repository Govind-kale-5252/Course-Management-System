package com.sunbeam.dao;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunbeam.entities.Role;

@Repository
public interface RoleDao extends JpaRepository<Role, Long> {

	Optional<Role> findByRoleName(String roleName);
	
	boolean existsByRoleName(String roleName);
	
	@SuppressWarnings("null")
	Page<Role> findAll(Pageable pageable);
	
	Page<Role> findByRoleNameContainingIgnoreCase(String roleName, Pageable pageable);
	

	
}
