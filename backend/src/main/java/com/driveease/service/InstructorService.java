package com.driveease.service;

import com.driveease.dto.AppDtos.InstructorRequest;
import com.driveease.dto.AppDtos.InstructorResponse;
import com.driveease.entity.*;
import com.driveease.exception.ConflictException;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.InstructorRepository;
import com.driveease.repository.LearnerRepository;
import com.driveease.repository.LessonRepository;
import com.driveease.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

@Service
public class InstructorService {

    private final InstructorRepository instructorRepository;
    private final UserRepository userRepository;
    private final LearnerRepository learnerRepository;
    private final LessonRepository lessonRepository;
    private final PasswordEncoder passwordEncoder;

    public InstructorService(
            InstructorRepository instructorRepository,
            UserRepository userRepository,
            LearnerRepository learnerRepository,
            LessonRepository lessonRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.instructorRepository = instructorRepository;
        this.userRepository = userRepository;
        this.learnerRepository = learnerRepository;
        this.lessonRepository = lessonRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<InstructorResponse> list(String search, AvailabilityStatus status, Specialization specialization) {
        return instructorRepository.searchAll(search).stream()
                .filter(i -> status == null || i.getAvailabilityStatus() == status)
                .filter(i -> specialization == null || i.getSpecialization() == specialization || i.getSpecialization() == Specialization.BOTH)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InstructorResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    @Transactional
    public InstructorResponse create(InstructorRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email '" + email + "' is already registered.");
        }
        String license = req.licenseNumber().trim().toUpperCase();
        if (instructorRepository.existsByLicenseNumberIgnoreCase(license)) {
            throw new ConflictException("Instructor license '" + license + "' is already registered.");
        }

        String rawPassword = (req.password() != null && !req.password().isBlank()) ? req.password() : "Password123!";
        User user = userRepository.save(new User(
                req.fullName().trim(),
                email,
                passwordEncoder.encode(rawPassword),
                req.phone().trim(),
                Role.INSTRUCTOR
        ));

        Instructor instructor = new Instructor();
        instructor.setUser(user);
        applyFields(instructor, req, license);
        return toResponse(instructorRepository.save(instructor));
    }

    @Transactional
    public InstructorResponse update(Long id, InstructorRequest req) {
        Instructor instructor = findEntity(id);
        User user = instructor.getUser();

        String nextEmail = req.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(nextEmail) && userRepository.existsByEmailIgnoreCase(nextEmail)) {
            throw new ConflictException("Email '" + nextEmail + "' is already used by another account.");
        }
        String nextLicense = req.licenseNumber().trim().toUpperCase();
        if (!instructor.getLicenseNumber().equalsIgnoreCase(nextLicense)
                && instructorRepository.existsByLicenseNumberIgnoreCase(nextLicense)) {
            throw new ConflictException("License '" + nextLicense + "' belongs to another instructor.");
        }

        user.setFullName(req.fullName().trim());
        user.setEmail(nextEmail);
        user.setPhone(req.phone().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepository.save(user);

        applyFields(instructor, req, nextLicense);
        return toResponse(instructorRepository.save(instructor));
    }

    @Transactional
    public InstructorResponse updateAvailability(Long id, AvailabilityStatus status) {
        Instructor instructor = findEntity(id);
        instructor.setAvailabilityStatus(status);
        return toResponse(instructorRepository.save(instructor));
    }

    @Transactional
    public void delete(Long id) {
        Instructor instructor = findEntity(id);
        User user = instructor.getUser();
        instructorRepository.delete(instructor);
        userRepository.delete(user);
    }

    public Instructor findEntity(Long id) {
        return instructorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Instructor not found with id: " + id));
    }

    public InstructorResponse toResponse(Instructor i) {
        long upcoming = lessonRepository.countByInstructorIdAndStatus(i.getId(), LessonStatus.SCHEDULED)
                + lessonRepository.countByInstructorIdAndStatus(i.getId(), LessonStatus.RESCHEDULED);
        return new InstructorResponse(
                i.getId(),
                i.getUser().getId(),
                i.getUser().getFullName(),
                i.getUser().getEmail(),
                i.getUser().getPhone(),
                i.getSpecialization(),
                i.getLicenseNumber(),
                i.getExperienceYears(),
                i.getAvailabilityStatus(),
                i.getWorkingDays(),
                i.getWorkingHoursStart(),
                i.getWorkingHoursEnd(),
                i.getVehicleAssigned(),
                i.getBio(),
                i.getRating(),
                learnerRepository.countByAssignedInstructorId(i.getId()),
                upcoming
        );
    }

    private void applyFields(Instructor instructor, InstructorRequest req, String license) {
        instructor.setSpecialization(req.specialization());
        instructor.setLicenseNumber(license);
        instructor.setExperienceYears(req.experienceYears());
        instructor.setAvailabilityStatus(
                req.availabilityStatus() != null ? req.availabilityStatus() : AvailabilityStatus.AVAILABLE
        );
        instructor.setWorkingDays(
                req.workingDays() != null && !req.workingDays().isBlank() ? req.workingDays().trim() : "Mon - Sat"
        );
        instructor.setWorkingHoursStart(
                req.workingHoursStart() != null ? req.workingHoursStart() : LocalTime.of(8, 0)
        );
        instructor.setWorkingHoursEnd(
                req.workingHoursEnd() != null ? req.workingHoursEnd() : LocalTime.of(18, 0)
        );
        instructor.setVehicleAssigned(req.vehicleAssigned().trim());
        instructor.setBio(req.bio());
        if (req.rating() != null) {
            instructor.setRating(req.rating());
        } else if (instructor.getRating() == null) {
            instructor.setRating(new BigDecimal("4.80"));
        }
    }
}
