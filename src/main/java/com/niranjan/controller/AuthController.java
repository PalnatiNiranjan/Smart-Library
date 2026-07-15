package com.niranjan.controller;

import com.niranjan.dto.LoginRequest;
import com.niranjan.dto.LoginResponse;
import com.niranjan.entity.StudentEntity;
import com.niranjan.exception.UnauthorizedException;
import com.niranjan.repository.StudentRepository;
import com.niranjan.response.ApiResponse;
import com.niranjan.security.CustomUserDetailsService;
import com.niranjan.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;

    public AuthController(StudentRepository studentRepository,
                           PasswordEncoder passwordEncoder,
                           JwtUtil jwtUtil,
                           CustomUserDetailsService userDetailsService) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        StudentEntity student = studentRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), student.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(student.getEmail());
        String token = jwtUtil.generateToken(userDetails);

        LoginResponse response = new LoginResponse(
                token,
                student.getEmail(),
                student.getFirstName(),
                student.getLastName(),
                student.getRole()
        );

        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }
}