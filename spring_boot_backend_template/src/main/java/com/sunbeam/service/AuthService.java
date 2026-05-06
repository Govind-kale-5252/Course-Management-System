package com.sunbeam.service;

import com.sunbeam.dto.LoginRequestDto;
import com.sunbeam.dto.LoginResponseDto;
import com.sunbeam.dto.UserDto;
import com.sunbeam.dto.UserResponseDto;

public interface AuthService {

	 LoginResponseDto login(LoginRequestDto dto);
	 
	 UserResponseDto Register(UserDto userDto);

	 
}
