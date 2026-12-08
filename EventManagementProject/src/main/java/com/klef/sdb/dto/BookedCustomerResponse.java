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
public class BookedCustomerResponse {
	private Long bookingId;
	private Long eventId;
	private String eventName;
	private Long customerId;
	private String customerName;
	private String customerEmail;
	private String customerContact;
	private int ticketsBooked;
	private Double totalAmount;
	private String status;
	private LocalDateTime bookedAt;
}
