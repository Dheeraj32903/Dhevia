package com.klef.sdb.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatisticsResponse {
	private long totalCustomers;
	private long totalOrganizers;
	private long totalEvents;
	private long totalBookings;
	private long confirmedBookings;
	private long cancelledBookings;
	private Double confirmedRevenue;
}
