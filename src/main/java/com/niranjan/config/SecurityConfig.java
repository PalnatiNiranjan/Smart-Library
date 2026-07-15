package com.niranjan.config;

import com.niranjan.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/students/register").permitAll()

                        .requestMatchers("POST", "/api/categories/**").hasRole("ADMIN")
                        .requestMatchers("PUT", "/api/categories/**").hasRole("ADMIN")
                        .requestMatchers("DELETE", "/api/categories/**").hasRole("ADMIN")
                        .requestMatchers("POST", "/api/authors/**").hasRole("ADMIN")
                        .requestMatchers("PUT", "/api/authors/**").hasRole("ADMIN")
                        .requestMatchers("DELETE", "/api/authors/**").hasRole("ADMIN")
                        .requestMatchers("POST", "/api/books/**").hasRole("ADMIN")
                        .requestMatchers("PUT", "/api/books/**").hasRole("ADMIN")
                        .requestMatchers("DELETE", "/api/books/**").hasRole("ADMIN")
                        .requestMatchers("/api/issues/**").hasRole("ADMIN")
                        .requestMatchers("/api/fines/**").hasRole("ADMIN")
                        .requestMatchers("/api/dashboard/**").hasRole("ADMIN")
                        .requestMatchers("/api/reports/**").hasRole("ADMIN")

                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}