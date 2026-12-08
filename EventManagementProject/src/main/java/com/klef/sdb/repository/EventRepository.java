package com.klef.sdb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.klef.sdb.entity.Event;

import jakarta.persistence.LockModeType;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em ORDER BY e.id DESC")
	List<Event> findAllWithManager();

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE e.id = :id")
	Optional<Event> findByIdWithManager(@Param("id") Long id);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE e.id = :id")
	Optional<Event> findByIdWithLock(@Param("id") Long id);

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE LOWER(e.category) LIKE LOWER(CONCAT('%', :category, '%')) ORDER BY e.id DESC")
	List<Event> findByCategoryIgnoreCase(@Param("category") String category);

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE LOWER(e.venue) LIKE LOWER(CONCAT('%', :venue, '%')) ORDER BY e.id DESC")
	List<Event> findByVenueIgnoreCase(@Param("venue") String venue);

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE LOWER(e.name) LIKE LOWER(CONCAT('%', :name, '%')) ORDER BY e.id DESC")
	List<Event> findByNameIgnoreCase(@Param("name") String name);

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE e.eventManager.id = :eventManagerId ORDER BY e.id DESC")
	List<Event> findByEventManagerId(@Param("eventManagerId") Long eventManagerId);

	@Query("SELECT e FROM Event e LEFT JOIN FETCH e.eventManager em WHERE " +
			"(:name IS NULL OR LOWER(e.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
			"(:category IS NULL OR LOWER(e.category) LIKE LOWER(CONCAT('%', :category, '%'))) AND " +
			"(:venue IS NULL OR LOWER(e.venue) LIKE LOWER(CONCAT('%', :venue, '%'))) " +
			"ORDER BY e.id DESC")
	List<Event> searchEvents(@Param("name") String name, @Param("category") String category,
			@Param("venue") String venue);
}
