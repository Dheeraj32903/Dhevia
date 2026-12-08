package com.klef.sdb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.klef.sdb.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
	Optional<User> findByEmail(String email);
	Optional<User> findByEmailIgnoreCase(String email);
	Optional<User> findByContact(String contact);
	Optional<User> findByNameIgnoreCase(String name);
	List<User> findByRole(String role);
	long countByRole(String role);
	boolean existsByEmail(String email);
}
