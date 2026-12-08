package com.klef.sdb.security;

import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import com.klef.sdb.exception.UnauthorizedException;

public final class SecurityUtils {

	private SecurityUtils() {
	}

	public static Optional<UserPrincipal> getCurrentUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		if (auth != null && auth.getPrincipal() instanceof UserPrincipal) {
			return Optional.of((UserPrincipal) auth.getPrincipal());
		}
		return Optional.empty();
	}

	public static Long getCurrentUserId() {
		return getCurrentUser().map(UserPrincipal::getId).orElse(null);
	}

	public static String getCurrentUserRole() {
		return getCurrentUser().map(UserPrincipal::getRole).orElse(null);
	}

	public static boolean isAdmin() {
		return "ADMIN".equalsIgnoreCase(getCurrentUserRole());
	}

	public static boolean isEventManager() {
		return "EVENT_MANAGER".equalsIgnoreCase(getCurrentUserRole());
	}

	public static boolean isUser() {
		return "USER".equalsIgnoreCase(getCurrentUserRole());
	}

	public static void checkCustomerOwnership(Long targetUserId) {
		if (isAdmin()) {
			return; // Admin has overall access
		}
		Long currentId = getCurrentUserId();
		if (currentId == null || !currentId.equals(targetUserId)) {
			throw new UnauthorizedException(
					"Access denied: You are not authorized to access another customer's resources.");
		}
	}

	public static void checkManagerOwnership(Long targetManagerId) {
		if (isAdmin()) {
			return; // Admin has overall access
		}
		Long currentId = getCurrentUserId();
		if (currentId == null || !currentId.equals(targetManagerId)) {
			throw new UnauthorizedException(
					"Access denied: You are not authorized to access or modify another Event Manager's resources.");
		}
	}
}
