package com.klef.sdb.service;

import com.klef.sdb.entity.Booking;

public interface EmailService {

	/**
	 * Sends a booking confirmation email to the user associated with the booking.
	 * 
	 * @param booking The persistent booking entity containing user, event, and booking details.
	 */
	void sendBookingConfirmationEmail(Booking booking);
}
