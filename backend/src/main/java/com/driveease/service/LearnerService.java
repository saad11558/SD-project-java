package com.driveease.service;

import com.driveease.dto.AppDtos.LearnerRequest;
import com.driveease.dto.AppDtos.LearnerResponse;
import com.driveease.entity.*;
import com.driveease.exception.ConflictException;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class LearnerService {

    private final LearnerRepository learnerRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final InstructorRepository instructorRepository;
    private final LessonRepository lessonRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    public LearnerService(
            LearnerRepository learnerRepository,
            UserRepository userRepository,
            CourseRepository courseRepository,
            InstructorRepository instructorRepository,
            LessonRepository lessonRepository,
            PaymentRepository paymentRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.learnerRepository = learnerRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.instructorRepository = instructorRepository;
        this.lessonRepository = lessonRepository;
        this.paymentRepository = paymentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<LearnerResponse> list(String search, LearnerStatus status, VehicleType vehicleType) {
        return learnerRepository.searchAll(search).stream()
                .filter(l -> status == null || l.getStatus() == status)
                .filter(l -> vehicleType == null || l.getPreferredVehicleType() == vehicleType)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public LearnerResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    @Transactional(readOnly = true)
    public List<LearnerResponse> listByInstructor(Long instructorId) {
        return learnerRepository.findByAssignedInstructorId(instructorId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public LearnerResponse create(LearnerRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email '" + email + "' is already registered.");
        }

        String rawPassword = (req.password() != null && !req.password().isBlank()) ? req.password() : "Password123!";
        User user = userRepository.save(new User(
                req.fullName().trim(),
                email,
                passwordEncoder.encode(rawPassword),
                req.phone().trim(),
                Role.LEARNER
        ));

        Learner learner = new Learner();
        learner.setUser(user);
        applyFields(learner, req);
        learner = learnerRepository.save(learner);

        if (learner.getEnrolledCourse() != null) {
            Payment invoice = new Payment();
            invoice.setLearner(learner);
            invoice.setCourse(learner.getEnrolledCourse());
            invoice.setAmount(BigDecimal.ZERO);
            invoice.setTotalCourseFee(learner.getEnrolledCourse().getFee());
            invoice.setPaymentMethod(PaymentMethod.CARD);
            invoice.setStatus(PaymentStatus.PENDING);
            invoice.setTransactionRef("TXN-DE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            invoice.setPaymentDate(LocalDate.now());
            invoice.setDueDate(LocalDate.now().plusDays(14));
            invoice.setNotes("Auto-generated tuition invoice on learner enrollment.");
            paymentRepository.save(invoice);
        }

        return toResponse(learner);
    }

    @Transactional
    public LearnerResponse update(Long id, LearnerRequest req) {
        Learner learner = findEntity(id);
        User user = learner.getUser();

        String nextEmail = req.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(nextEmail) && userRepository.existsByEmailIgnoreCase(nextEmail)) {
            throw new ConflictException("Email '" + nextEmail + "' belongs to another account.");
        }

        user.setFullName(req.fullName().trim());
        user.setEmail(nextEmail);
        user.setPhone(req.phone().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepository.save(user);

        applyFields(learner, req);
        return toResponse(learnerRepository.save(learner));
    }

    @Transactional
    public void delete(Long id) {
        Learner learner = findEntity(id);
        User user = learner.getUser();
        learnerRepository.delete(learner);
        userRepository.delete(user);
    }

    @Transactional
    public void recalculateProgress(Learner learner) {
        if (learner.getEnrolledCourse() == null || learner.getEnrolledCourse().getTotalSessions() <= 0) {
            return;
        }
        long completed = lessonRepository.countByLearnerIdAndStatus(learner.getId(), LessonStatus.COMPLETED);
        int pct = (int) Math.min(100, Math.round((completed * 100.0) / learner.getEnrolledCourse().getTotalSessions()));
        learner.setProgressPercentage(pct);
        if (pct >= 100) {
            learner.setStatus(LearnerStatus.COMPLETED);
        }
        learnerRepository.save(learner);
    }

    public Learner findEntity(Long id) {
        return learnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found with id: " + id));
    }

    public LearnerResponse toResponse(Learner l) {
        Course c = l.getEnrolledCourse();
        Instructor i = l.getAssignedInstructor();
        long completed = lessonRepository.countByLearnerIdAndStatus(l.getId(), LessonStatus.COMPLETED);
        long total = lessonRepository.findByLearnerIdDetailed(l.getId()).size();
        return new LearnerResponse(
                l.getId(),
                l.getUser().getId(),
                l.getUser().getFullName(),
                l.getUser().getEmail(),
                l.getUser().getPhone(),
                l.getDateOfBirth(),
                l.getAddress(),
                l.getLicensePermitNumber(),
                l.getPreferredVehicleType(),
                c != null ? c.getId() : null,
                c != null ? c.getTitle() : null,
                c != null ? c.getCode() : null,
                c != null ? c.getFee() : null,
                i != null ? i.getId() : null,
                i != null ? i.getUser().getFullName() : null,
                l.getEnrollmentDate(),
                l.getProgressPercentage(),
                l.getStatus(),
                completed,
                total
        );
    }

    private void applyFields(Learner learner, LearnerRequest req) {
        learner.setDateOfBirth(req.dateOfBirth());
        learner.setAddress(req.address());
        learner.setLicensePermitNumber(req.licensePermitNumber());
        learner.setPreferredVehicleType(
                req.preferredVehicleType() != null ? req.preferredVehicleType() : VehicleType.CAR
        );
        if (req.enrolledCourseId() != null) {
            Course course = courseRepository.findById(req.enrolledCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
            learner.setEnrolledCourse(course);
        } else {
            learner.setEnrolledCourse(null);
        }
        if (req.assignedInstructorId() != null) {
            Instructor instructor = instructorRepository.findById(req.assignedInstructorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Instructor not found"));
            learner.setAssignedInstructor(instructor);
        } else {
            learner.setAssignedInstructor(null);
        }
        learner.setEnrollmentDate(req.enrollmentDate() != null ? req.enrollmentDate() : LocalDate.now());
        if (req.progressPercentage() != null) {
            learner.setProgressPercentage(Math.max(0, Math.min(100, req.progressPercentage())));
        }
        learner.setStatus(req.status() != null ? req.status() : LearnerStatus.ACTIVE);
    }
}
