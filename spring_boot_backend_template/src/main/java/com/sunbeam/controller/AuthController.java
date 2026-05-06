package com.sunbeam.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunbeam.dto.LoginRequestDto;
import com.sunbeam.dto.LoginResponseDto;
import com.sunbeam.dto.UserDto;
import com.sunbeam.dto.UserResponseDto;
import com.sunbeam.service.AuthService;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins ="*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDto> login(
            @RequestBody LoginRequestDto dto) {
        return ResponseEntity.ok(authService.login(dto));
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponseDto> addUser(@RequestBody UserDto userDto) {
        return new ResponseEntity<>(authService.Register(userDto), HttpStatus.CREATED);
    }
}