package com.klef.sdb.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.klef.sdb.dto.UserRequest;
import com.klef.sdb.dto.UserResponse;
import com.klef.sdb.entity.User;
import com.klef.sdb.exception.ResourceNotFoundException;
import com.klef.sdb.mapper.DtoMapper;
import com.klef.sdb.repository.UserRepository;
import com.klef.sdb.security.SecurityUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final DtoMapper dtoMapper;

	@Override
	public UserResponse saveUser(UserRequest request) {
		if (userRepository.existsByEmail(request.getEmail())) {
			throw new IllegalArgumentException("User with email already exists: " + request.getEmail());
		}

		User user = User.builder()
				.name(request.getName())
				.email(request.getEmail())
				.password(passwordEncoder.encode(request.getPassword()))
				.contact(request.getContact())
				.role("USER")
				.status("ACTIVE")
				.build();

		return dtoMapper.toUserResponse(userRepository.save(user));
	}

	@Override
	public List<UserResponse> getAllUsers() {
		return userRepository.findAll()
				.stream()
				.map(dtoMapper::toUserResponse)
				.toList();
	}

	@Override
	public UserResponse getUserById(Long id) {
		if (SecurityUtils.isUser()) {
			SecurityUtils.checkCustomerOwnership(id);
		}
		User user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id : " + id));
		return dtoMapper.toUserResponse(user);
	}

	@Override
	public UserResponse updateUser(Long id, UserRequest request) {
		if (SecurityUtils.isUser()) {
			SecurityUtils.checkCustomerOwnership(id);
		}
		User user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id : " + id));

		user.setName(request.getName());
		user.setEmail(request.getEmail());
		if (request.getPassword() != null && !request.getPassword().isBlank()) {
			user.setPassword(passwordEncoder.encode(request.getPassword()));
		}
		user.setContact(request.getContact());

		return dtoMapper.toUserResponse(userRepository.save(user));
	}

	@Override
	public void deleteUser(Long id) {
		if (SecurityUtils.isUser()) {
			SecurityUtils.checkCustomerOwnership(id);
		}
		User user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id : " + id));
		userRepository.delete(user);
	}
}
