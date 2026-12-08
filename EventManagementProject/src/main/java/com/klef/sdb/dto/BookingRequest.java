package com.klef.sdb.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequest {

	private Long userId;
	private Long eventId;

	@Positive(message = "Quantity must be positive")
	private int quantity;

	private Double totalAmount; // Optional: can be auto-calculated from event price * quantity
}
