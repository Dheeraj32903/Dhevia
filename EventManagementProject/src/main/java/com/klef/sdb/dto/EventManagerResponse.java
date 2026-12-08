package com.klef.sdb.dto;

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
public class EventManagerResponse {
	private Long id;
	private String name;
	private String email;
	private String contact;
	private String organization;
	private String role; // "EVENT_MANAGER"
	private String message;
}
