package com.klef.sdb.dto;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.klef.sdb.entity.BookingStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BookingResponse {
	private Long id; // booking identifier
	private int quantity;
	private Double totalAmount;
	private BookingStatus status;
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
	private EventResponse event; // nested event with manager
	private UserResponse user; // customer details
	private String message;
}
