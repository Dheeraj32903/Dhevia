package com.klef.sdb.service;

import com.klef.sdb.dto.GoogleLoginRequest;
import com.klef.sdb.dto.LoginRequest;
import com.klef.sdb.dto.LoginResponse;

public interface AuthService {
	LoginResponse login(LoginRequest request);
	LoginResponse googleLogin(GoogleLoginRequest request);
}
