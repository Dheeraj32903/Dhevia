package com.klef.sdb.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.klef.sdb.entity.Booking;
import com.klef.sdb.entity.Event;
import com.klef.sdb.entity.User;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

	private final ObjectProvider<JavaMailSender> mailSenderProvider;

	@Value("${app.mail.from:noreply@eventmanagement.com}")
	private String fromEmail;

	@Value("${app.mail.enabled:true}")
	private boolean emailEnabled;

	@Value("${app.frontend.url:http://localhost:5173}")
	private String frontendUrl;

	@Override
	public void sendBookingConfirmationEmail(Booking booking) {
		if (!emailEnabled) {
			log.info("Email notifications are disabled. Skipping email for booking ID: {}",
					booking != null ? booking.getId() : "null");
			return;
		}
		if (booking == null) {
			log.warn("Cannot send confirmation email: Booking object is null.");
			return;
		}

		User user = booking.getUser();
		if (user == null || user.getEmail() == null || user.getEmail().isBlank()) {
			log.warn("Cannot send confirmation email for booking ID {}: User email is missing.", booking.getId());
			return;
		}

		JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
		if (mailSender == null) {
			log.warn("JavaMailSender bean is not configured. Email notification skipped for booking ID: {}", booking.getId());
			return;
		}

		Event event = booking.getEvent();
		String recipientEmail = user.getEmail().trim();
		String userName = (user.getName() != null && !user.getName().isBlank()) ? user.getName() : "Customer";
		String eventName = (event != null && event.getName() != null) ? event.getName() : "Event";
		String description = (event != null && event.getDescription() != null) ? event.getDescription() : "N/A";
		String venue = (event != null && event.getVenue() != null) ? event.getVenue() : "Venue TBA";
		String dateStr = resolveEventDate(event);

		Double unitPrice = (event != null && event.getPrice() != null) ? event.getPrice() : 0.0;
		int quantity = booking.getQuantity();
		Double totalAmount = booking.getTotalAmount() != null ? booking.getTotalAmount() : (unitPrice * quantity);
		String statusStr = booking.getStatus() != null ? booking.getStatus().name() : "CONFIRMED";
		Long bookingId = booking.getId();
		String organizerName = resolveOrganizerName(event);

		String subject = "Booking Confirmed - " + eventName + " | Dhevia";

		try {
			MimeMessage message = mailSender.createMimeMessage();
			MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

			try {
				helper.setFrom(fromEmail, "Dhevia Events");
			} catch (Exception e) {
				helper.setFrom(fromEmail);
			}
			helper.setTo(recipientEmail);
			helper.setSubject(subject);

			String plainText = buildPlainText(userName, eventName, description, venue, dateStr, quantity, unitPrice, totalAmount, bookingId, statusStr, organizerName);
			String htmlText = buildHtmlText(userName, eventName, description, venue, dateStr, quantity, unitPrice, totalAmount, bookingId, statusStr, organizerName);
			helper.setText(plainText, htmlText);

			mailSender.send(message);
			log.info("Booking confirmation email dispatched to {} for booking ID: {}", recipientEmail, bookingId);
		} catch (Exception ex) {
			// Email delivery failure must never roll back a confirmed booking
			log.error("Failed to deliver booking confirmation email to {} for booking ID {}. Cause: {}",
					recipientEmail, bookingId, ex.getMessage());
		}
	}

	private String resolveEventDate(Event event) {
		if (event == null) {
			return "Date TBA";
		}
		if (event.getDate() != null && !event.getDate().isBlank()) {
			return event.getDate();
		}
		if (event.getStartDate() != null && !event.getStartDate().isBlank()) {
			return event.getStartDate() + (event.getEndDate() != null && !event.getEndDate().isBlank()
					? " to " + event.getEndDate()
					: "");
		}
		return "Date TBA";
	}

	private String resolveOrganizerName(Event event) {
		if (event == null) {
			return "Dhevia Verified Host";
		}
		if (event.getEventManager() != null && event.getEventManager().getName() != null) {
			return event.getEventManager().getName();
		}
		return event.getEventBy() != null ? event.getEventBy() : "Dhevia Verified Host";
	}

	private String buildPlainText(String userName, String eventName, String description, String venue,
			String dateStr, int quantity, Double unitPrice, Double totalAmount, Long bookingId, String statusStr, String organizerName) {
		return "Hello " + userName + ",\n\n"
				+ "Your booking has been successfully confirmed on Dhevia!\n\n"
				+ "Event Details:\n"
				+ "Event: " + eventName + "\n"
				+ "Organized by: " + organizerName + "\n"
				+ "Description: " + description + "\n"
				+ "Venue: " + venue + "\n"
				+ "Date: " + dateStr + "\n"
				+ "Tickets: " + quantity + "\n"
				+ "Price per Ticket: \u20B9" + String.format("%.2f", unitPrice) + "\n"
				+ "Total Amount: \u20B9" + String.format("%.2f", totalAmount) + "\n\n"
				+ "Booking ID: #" + bookingId + "\n"
				+ "Status: " + statusStr + "\n\n"
				+ "Thank you for choosing Dhevia.\n"
				+ "Discover. Book. Experience.\n\n"
				+ "\u00A9 2026 Dhevia.\n"
				+ "This is an automated email. Please do not reply.\n";
	}

	private String buildHtmlContentWrapper(String body) {
		return "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">"
				+ "<style>"
				+ "body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #0f172a; }"
				+ ".container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }"
				+ ".header { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #ffffff; padding: 32px 24px; text-align: center; }"
				+ ".header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }"
				+ ".header p { margin: 6px 0 0 0; font-size: 13px; color: rgba(255,255,255,0.85); font-weight: 500; letter-spacing: 0.05em; text-transform: uppercase; }"
				+ ".content { padding: 28px 24px; }"
				+ ".event-card { background: #f8fafc; border-left: 4px solid #4f46e5; border-radius: 12px; padding: 20px; margin: 20px 0; border: 1px solid #e2e8f0; border-left-width: 4px; }"
				+ ".table { width: 100%; border-collapse: collapse; margin-top: 12px; }"
				+ ".table td { padding: 8px 4px; vertical-align: top; font-size: 13px; }"
				+ ".table td.label { font-weight: 600; color: #64748b; width: 38%; }"
				+ ".table td.value { color: #0f172a; font-weight: 500; }"
				+ ".status-badge { display: inline-block; background-color: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; padding: 3px 10px; border-radius: 9999px; font-weight: 700; font-size: 12px; }"
				+ ".cta-btn { display: inline-block; background: #4f46e5; color: #ffffff !important; font-weight: 700; font-size: 13px; padding: 12px 24px; border-radius: 12px; text-decoration: none; margin: 16px 0; }"
				+ ".footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px; text-align: center; font-size: 12px; color: #64748b; line-height: 1.6; }"
				+ "</style></head><body>"
				+ "<div class=\"container\">"
				+ "<div class=\"header\">"
				+ "<h1>Booking Confirmed!</h1>"
				+ "<p>Dhevia &bull; Discover. Book. Experience.</p>"
				+ "</div>"
				+ "<div class=\"content\">"
				+ body
				+ "</div>"
				+ "<div class=\"footer\">"
				+ "Thank you for choosing <strong>Dhevia</strong>.<br>"
				+ "Discover. Book. Experience.<br><br>"
				+ "&copy; 2026 Dhevia.<br>"
				+ "This is an automated email. Please do not reply."
				+ "</div>"
				+ "</div></body></html>";
	}

	private String buildHtmlText(String userName, String eventName, String description, String venue,
			String dateStr, int quantity, Double unitPrice, Double totalAmount, Long bookingId, String statusStr, String organizerName) {
		String bookingsLink = frontendUrl.replaceAll("/+$", "") + "/user/my-bookings";
		String body = "<p>Hello <strong>" + escapeHtml(userName) + "</strong>,</p>"
				+ "<p>Your booking has been successfully confirmed and your official ticket pass is ready!</p>"
				+ "<div class=\"event-card\">"
				+ "<h3 style=\"margin-top:0; color:#1e1b4b; font-size:18px;\">" + escapeHtml(eventName) + "</h3>"
				+ "<div style=\"font-size:12px; color:#6366f1; font-weight:600; margin-bottom:8px;\">Organized by: " + escapeHtml(organizerName) + "</div>"
				+ (!description.isBlank() && !"N/A".equals(description)
						? "<p style=\"color:#475569; font-size:13px; line-height:1.5;\">" + escapeHtml(description) + "</p>"
						: "")
				+ "<table class=\"table\">"
				+ "<tr><td class=\"label\">Venue:</td><td class=\"value\">" + escapeHtml(venue) + "</td></tr>"
				+ "<tr><td class=\"label\">Date &amp; Time:</td><td class=\"value\">" + escapeHtml(dateStr) + "</td></tr>"
				+ "<tr><td class=\"label\">Tickets Reserved:</td><td class=\"value\"><strong>" + quantity + " pass(es)</strong></td></tr>"
				+ "<tr><td class=\"label\">Price per Ticket:</td><td class=\"value\">\u20B9" + String.format("%.2f", unitPrice) + "</td></tr>"
				+ "<tr><td class=\"label\">Total Paid:</td><td class=\"value\" style=\"color:#4f46e5; font-size:16px; font-weight:800;\">\u20B9" + String.format("%.2f", totalAmount) + "</td></tr>"
				+ "<tr><td class=\"label\">Booking ID:</td><td class=\"value\">#" + bookingId + "</td></tr>"
				+ "<tr><td class=\"label\">Status:</td><td class=\"value\"><span class=\"status-badge\">" + escapeHtml(statusStr) + "</span></td></tr>"
				+ "</table>"
				+ "</div>"
				+ "<div style=\"text-align:center;\">"
				+ "<a href=\"" + escapeHtml(bookingsLink) + "\" class=\"cta-btn\">View My Booking Pass</a>"
				+ "</div>";

		return buildHtmlContentWrapper(body);
	}

	private String escapeHtml(String text) {
		if (text == null) {
			return "";
		}
		return text.replace("&", "&amp;")
				.replace("<", "&lt;")
				.replace(">", "&gt;")
				.replace("\"", "&quot;")
				.replace("'", "&#39;");
	}
}
