package com.driveease.dto;

import com.driveease.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

public class AppDtos {

    // ---- Course DTOs ----
    public record CourseRequest(
            @NotBlank(message = "Course code is required") String code,
            @NotBlank(message = "Course title is required") String title,
            @NotNull(message = "Vehicle type is required") VehicleType vehicleType,
            @NotNull(message = "Course level is required") CourseLevel level,
            @NotBlank(message = "Description is required") String description,
            @NotNull @Min(1) Integer totalHours,
            @NotNull @Min(1) Integer totalSessions,
            @NotNull @DecimalMin("1.00") BigDecimal fee,
            Boolean active
    ) {}

    public record CourseResponse(
            Long id,
            String code,
            String title,
            VehicleType vehicleType,
            CourseLevel level,
            String description,
            Integer totalHours,
            Integer totalSessions,
            BigDecimal fee,
            boolean active,
            long enrolledLearnersCount
    ) {}

    // ---- Instructor DTOs ----
    public record InstructorRequest(
            @NotBlank(message = "Full name is required") String fullName,
            @NotBlank(message = "Email is required") @Email String email,
            String password,
            @NotBlank(message = "Phone number is required") String phone,
            @NotNull(message = "Specialization is required") Specialization specialization,
            @NotBlank(message = "License number is required") String licenseNumber,
            @NotNull @Min(0) @Max(50) Integer experienceYears,
            AvailabilityStatus availabilityStatus,
            String workingDays,
            LocalTime workingHoursStart,
            LocalTime workingHoursEnd,
            @NotBlank(message = "Assigned vehicle is required") String vehicleAssigned,
            String bio,
            BigDecimal rating
    ) {}

    public record InstructorResponse(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            Specialization specialization,
            String licenseNumber,
            Integer experienceYears,
            AvailabilityStatus availabilityStatus,
            String workingDays,
            LocalTime workingHoursStart,
            LocalTime workingHoursEnd,
            String vehicleAssigned,
            String bio,
            BigDecimal rating,
            long assignedLearnersCount,
            long upcomingLessonsCount
    ) {}

    // ---- Learner DTOs ----
    public record LearnerRequest(
            @NotBlank(message = "Full name is required") String fullName,
            @NotBlank(message = "Email is required") @Email String email,
            String password,
            @NotBlank(message = "Phone number is required") String phone,
            LocalDate dateOfBirth,
            String address,
            String licensePermitNumber,
            VehicleType preferredVehicleType,
            Long enrolledCourseId,
            Long assignedInstructorId,
            LocalDate enrollmentDate,
            Integer progressPercentage,
            LearnerStatus status
    ) {}

    public record LearnerResponse(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            LocalDate dateOfBirth,
            String address,
            String licensePermitNumber,
            VehicleType preferredVehicleType,
            Long enrolledCourseId,
            String enrolledCourseTitle,
            String enrolledCourseCode,
            BigDecimal enrolledCourseFee,
            Long assignedInstructorId,
            String assignedInstructorName,
            LocalDate enrollmentDate,
            Integer progressPercentage,
            LearnerStatus status,
            long completedLessonsCount,
            long totalLessonsCount
    ) {}

    // ---- Lesson DTOs ----
    public record LessonRequest(
            @NotNull(message = "Learner is required") Long learnerId,
            @NotNull(message = "Instructor is required") Long instructorId,
            @NotNull(message = "Course is required") Long courseId,
            @NotNull(message = "Lesson date is required") LocalDate lessonDate,
            @NotNull(message = "Start time is required") LocalTime startTime,
            @NotNull(message = "End time is required") LocalTime endTime,
            Integer sessionNumber,
            @NotBlank(message = "Lesson topic is required") String topic,
            String pickupLocation,
            LessonStatus status,
            String progressNotes,
            Integer score
    ) {}

    public record RescheduleRequest(
            @NotNull(message = "New date is required") LocalDate lessonDate,
            @NotNull(message = "New start time is required") LocalTime startTime,
            @NotNull(message = "New end time is required") LocalTime endTime,
            String pickupLocation,
            String progressNotes
    ) {}

    public record LessonProgressRequest(
            @NotNull(message = "Status is required") LessonStatus status,
            String progressNotes,
            @Min(0) @Max(100) Integer score
    ) {}

    public record LessonResponse(
            Long id,
            Long learnerId,
            String learnerName,
            String learnerPhone,
            Long instructorId,
            String instructorName,
            String instructorVehicle,
            Long courseId,
            String courseTitle,
            VehicleType vehicleType,
            LocalDate lessonDate,
            LocalTime startTime,
            LocalTime endTime,
            Integer sessionNumber,
            String topic,
            String pickupLocation,
            LessonStatus status,
            String progressNotes,
            Integer score
    ) {}

    // ---- Payment DTOs ----
    public record PaymentRequest(
            @NotNull(message = "Learner is required") Long learnerId,
            @NotNull(message = "Course is required") Long courseId,
            @NotNull @DecimalMin("0.00") BigDecimal amount,
            BigDecimal totalCourseFee,
            @NotNull PaymentMethod paymentMethod,
            PaymentStatus status,
            LocalDate paymentDate,
            LocalDate dueDate,
            String notes
    ) {}

    public record PaymentResponse(
            Long id,
            Long learnerId,
            String learnerName,
            String learnerEmail,
            Long courseId,
            String courseTitle,
            String courseCode,
            BigDecimal amount,
            BigDecimal totalCourseFee,
            BigDecimal remainingBalance,
            PaymentMethod paymentMethod,
            PaymentStatus status,
            String transactionRef,
            LocalDate paymentDate,
            LocalDate dueDate,
            String notes
    ) {}

    // ---- Notification DTO ----
    public record NotificationResponse(
            Long id,
            String title,
            String message,
            NotificationType type,
            boolean read,
            LocalDateTime createdAt
    ) {}

    // ---- Dashboard DTOs ----
    public record MonthlyRevenuePoint(
            String month,
            BigDecimal collected,
            BigDecimal pending
    ) {}

    public record CategoryCountPoint(
            String name,
            long value
    ) {}

    public record AdminDashboardResponse(
            long totalLearners,
            long activeLearners,
            long totalInstructors,
            long availableInstructors,
            long totalLessons,
            long scheduledBookings,
            long completedLessons,
            long activeCourses,
            BigDecimal totalRevenue,
            BigDecimal pendingRevenue,
            List<MonthlyRevenuePoint> revenueChart,
            List<CategoryCountPoint> lessonsByStatus,
            List<CategoryCountPoint> enrollmentsByCourse,
            List<LessonResponse> recentBookings,
            List<InstructorResponse> instructorSnapshot
    ) {}

    public record LearnerPortalResponse(
            LearnerResponse profile,
            InstructorResponse assignedInstructor,
            CourseResponse enrolledCourse,
            List<LessonResponse> lessons,
            List<PaymentResponse> payments,
            BigDecimal totalPaid,
            BigDecimal totalDue
    ) {}

    public record InstructorPortalResponse(
            InstructorResponse profile,
            List<LearnerResponse> assignedLearners,
            List<LessonResponse> schedule,
            long todayLessonsCount,
            long completedLessonsCount,
            long scheduledLessonsCount
    ) {}

    public record ApiErrorResponse(
            int status,
            String error,
            String message,
            LocalDateTime timestamp,
            Map<String, String> fieldErrors
    ) {}
}
