package com.klef.sdb.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.klef.sdb.entity.EventManager;

@Repository
public interface EventManagerRepository extends JpaRepository<EventManager, Long> {
	Optional<EventManager> findByEmailIgnoreCase(String email);

	Optional<EventManager> findByContact(String contact);

	boolean existsByEmail(String email);
}
