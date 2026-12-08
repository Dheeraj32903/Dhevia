package com.klef.sdb.dto;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EventResponse {
	private Long id; // event identifier
	private String name;
	private String description;
	private String category;
	private String venue;
	private String startDate;
	private String endDate;
	private Double price;
	private int totalSeats;
	private int availableSeats;
	private EventManagerResponse eventManager;
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
	private String message;
}
