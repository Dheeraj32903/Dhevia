package com.klef.sdb.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EventRequest {

	@NotBlank(message = "Name is required")
	private String name;

	@NotBlank(message = "Description is required")
	private String description;

	@NotBlank(message = "Category is required")
	private String category;

	@NotBlank(message = "Venue is required")
	private String venue;

	@NotBlank(message = "Start date is required")
	private String startDate;

	@NotBlank(message = "End date is required")
	private String endDate;

	@NotBlank(message = "Event organizer (eventBy) is required")
	private String eventBy;

	private String date; // Optional backwards compatibility

	@NotNull(message = "Price is required")
	@PositiveOrZero(message = "Price must be zero or positive")
	private Double price;

	private Integer quantity;

	private Integer totalSeats;
	private Integer availableSeats;

	private Long eventManagerId;
}
