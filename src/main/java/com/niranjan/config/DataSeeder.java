package com.niranjan.config;

import com.niranjan.entity.Role;
import com.niranjan.entity.StudentEntity;
import com.niranjan.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (studentRepository.existsByEmail("admin@library.com")) {
            return; // already seeded, do nothing
        }

        StudentEntity admin = new StudentEntity();
        admin.setStudentId("ADMIN001");
        admin.setFirstName("System");
        admin.setLastName("Admin");
        admin.setEmail("admin@library.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole(Role.ADMIN);

        studentRepository.save(admin);
        System.out.println("Default admin account created: admin@library.com / admin123");
    }
}