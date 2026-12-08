package com.klef.sdb.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.klef.sdb.entity.Admin;

@Repository
public interface AdminRepository extends JpaRepository<Admin, String> {
	Optional<Admin> findByUsername(String username);
	Optional<Admin> findByUsernameIgnoreCase(String username);
}
