package com.driveease.dto;

import com.driveease.entity.Role;
import com.driveease.entity.VehicleType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password,

            @NotBlank(message = "Phone number is required")
            String phone,

            VehicleType preferredVehicleType,
            Long enrolledCourseId,
            String address,
            String licensePermitNumber
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            Long profileId
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}
}
