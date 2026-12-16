package com.driveease.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "learners")
public class Learner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(length = 255)
    private String address;

    @Column(name = "license_permit_number", length = 60)
    private String licensePermitNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_vehicle_type", nullable = false, length = 20)
    private VehicleType preferredVehicleType = VehicleType.CAR;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enrolled_course_id")
    private Course enrolledCourse;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_instructor_id")
    private Instructor assignedInstructor;

    @Column(name = "enrollment_date", nullable = false)
    private LocalDate enrollmentDate = LocalDate.now();

    @Column(name = "progress_percentage", nullable = false)
    private Integer progressPercentage = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LearnerStatus status = LearnerStatus.ACTIVE;

    public Learner() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getLicensePermitNumber() { return licensePermitNumber; }
    public void setLicensePermitNumber(String licensePermitNumber) { this.licensePermitNumber = licensePermitNumber; }
    public VehicleType getPreferredVehicleType() { return preferredVehicleType; }
    public void setPreferredVehicleType(VehicleType preferredVehicleType) { this.preferredVehicleType = preferredVehicleType; }
    public Course getEnrolledCourse() { return enrolledCourse; }
    public void setEnrolledCourse(Course enrolledCourse) { this.enrolledCourse = enrolledCourse; }
    public Instructor getAssignedInstructor() { return assignedInstructor; }
    public void setAssignedInstructor(Instructor assignedInstructor) { this.assignedInstructor = assignedInstructor; }
    public LocalDate getEnrollmentDate() { return enrollmentDate; }
    public void setEnrollmentDate(LocalDate enrollmentDate) { this.enrollmentDate = enrollmentDate; }
    public Integer getProgressPercentage() { return progressPercentage; }
    public void setProgressPercentage(Integer progressPercentage) { this.progressPercentage = progressPercentage; }
    public LearnerStatus getStatus() { return status; }
    public void setStatus(LearnerStatus status) { this.status = status; }
}
