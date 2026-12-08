package com.klef.sdb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.klef.sdb.entity.Booking;
import com.klef.sdb.entity.BookingStatus;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

	long countByStatus(BookingStatus status);

	@Query("SELECT COALESCE(SUM(b.totalAmount), 0.0) FROM Booking b WHERE b.status = :status")
	Double sumRevenueByStatus(@Param("status") BookingStatus status);

	default Double sumConfirmedRevenue() {
		return sumRevenueByStatus(BookingStatus.CONFIRMED);
	}

	@Query("SELECT b FROM Booking b JOIN FETCH b.user u JOIN FETCH b.event e LEFT JOIN FETCH e.eventManager em ORDER BY b.createdAt DESC")
	List<Booking> findRecentBookings(Pageable pageable);

	@Query("SELECT b FROM Booking b JOIN FETCH b.user u JOIN FETCH b.event e LEFT JOIN FETCH e.eventManager em WHERE b.user.id = :userId ORDER BY b.createdAt DESC")
	List<Booking> findByUserId(@Param("userId") Long userId);

	@Query("SELECT b FROM Booking b JOIN FETCH b.user u JOIN FETCH b.event e LEFT JOIN FETCH e.eventManager em WHERE b.event.id = :eventId ORDER BY b.createdAt DESC")
	List<Booking> findByEventId(@Param("eventId") Long eventId);

	@Query("SELECT b FROM Booking b JOIN FETCH b.user u JOIN FETCH b.event e LEFT JOIN FETCH e.eventManager em WHERE b.event.id IN :eventIds ORDER BY b.createdAt DESC")
	List<Booking> findByEventIdIn(@Param("eventIds") List<Long> eventIds);

	@Query("SELECT b FROM Booking b JOIN FETCH b.user u JOIN FETCH b.event e LEFT JOIN FETCH e.eventManager em WHERE b.id = :id")
	Optional<Booking> findByIdWithDetails(@Param("id") Long id);

	@Query("SELECT b FROM Booking b JOIN FETCH b.user u JOIN FETCH b.event e LEFT JOIN FETCH e.eventManager em ORDER BY b.createdAt DESC")
	List<Booking> findAllWithDetails();

	@Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.event.id = :eventId")
	boolean existsByEventId(@Param("eventId") Long eventId);

	@Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.user.id = :userId")
	boolean existsByUserId(@Param("userId") Long userId);
}
