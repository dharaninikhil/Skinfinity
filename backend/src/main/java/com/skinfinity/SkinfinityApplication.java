package com.skinfinity;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

/**
 * Entry point for the Skinfinity backend API.
 *
 * Skinfinity is a K-Beauty e-commerce platform: REST APIs (Spring Boot),
 * MySQL (Hibernate/JPA), Spring Security + JWT, and a React frontend.
 */
@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.skinfinity")
public class SkinfinityApplication {

    public static void main(String[] args) {
        SpringApplication.run(SkinfinityApplication.class, args);
    }
}
