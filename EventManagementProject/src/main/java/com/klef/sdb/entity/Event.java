package com.klef.sdb.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "event_table")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Event {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 150)
	private String name;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String description;

	@Column(nullable = false, length = 100)
	private String category;

	@Column(nullable = false, length = 150)
	private String venue;

	@Column(name = "start_date", length = 50)
	private String startDate;

	@Column(name = "end_date", length = 50)
	private String endDate;

	@Column(name = "event_by", length = 150)
	private String eventBy;

	@Column(name = "date", length = 100)
	private String date;

	@Column(nullable = false)
	private Double price;

	@Column(name = "total_seats", nullable = false)
	private int totalSeats;

	@Column(name = "available_seats", nullable = false)
	private int availableSeats;

	@Column(name = "quantity")
	@Builder.Default
	private Integer quantity = 0;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "event_manager_id", nullable = false)
	private EventManager eventManager;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	// Backwards compatibility helpers
	public int getQuantity() {
		return availableSeats;
	}

	public void setQuantity(int quantity) {
		this.quantity = quantity;
		this.availableSeats = quantity;
		if (this.totalSeats == 0) {
			this.totalSeats = quantity;
		}
	}

	public void setAvailableSeats(int availableSeats) {
		this.availableSeats = availableSeats;
		this.quantity = availableSeats;
	}

	@PrePersist
	@PreUpdate
	public void syncQuantityWithAvailableSeats() {
		this.quantity = this.availableSeats;
	}

	public Long getEventManagerId() {
		return eventManager != null ? eventManager.getId() : null;
	}
}
