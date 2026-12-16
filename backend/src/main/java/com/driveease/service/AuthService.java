package com.driveease.service;

import com.driveease.dto.AuthDtos.*;
import com.driveease.entity.*;
import com.driveease.exception.ConflictException;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.*;
import com.driveease.security.JwtService;
import com.driveease.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final LearnerRepository learnerRepository;
    private final InstructorRepository instructorRepository;
    private final CourseRepository courseRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    public AuthService(
            UserRepository userRepository,
            LearnerRepository learnerRepository,
            InstructorRepository instructorRepository,
            CourseRepository courseRepository,
            PaymentRepository paymentRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.learnerRepository = learnerRepository;
        this.instructorRepository = instructorRepository;
        this.courseRepository = courseRepository;
        this.paymentRepository = paymentRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, buildSummary(principal));
    }

    @Transactional
    public AuthResponse registerLearner(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with email " + normalizedEmail + " already exists.");
        }

        User user = new User(
                request.fullName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.password()),
                request.phone().trim(),
                Role.LEARNER
        );
        user = userRepository.save(user);

        Learner learner = new Learner();
        learner.setUser(user);
        learner.setAddress(request.address());
        learner.setLicensePermitNumber(request.licensePermitNumber());
        learner.setPreferredVehicleType(
                request.preferredVehicleType() != null ? request.preferredVehicleType() : VehicleType.CAR
        );
        learner.setEnrollmentDate(LocalDate.now());
        learner.setProgressPercentage(0);
        learner.setStatus(LearnerStatus.ACTIVE);

        Course selectedCourse = null;
        if (request.enrolledCourseId() != null) {
            selectedCourse = courseRepository.findById(request.enrolledCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Selected course not found"));
            learner.setEnrolledCourse(selectedCourse);
        }

        learner = learnerRepository.save(learner);

        if (selectedCourse != null) {
            Payment invoice = new Payment();
            invoice.setLearner(learner);
            invoice.setCourse(selectedCourse);
            invoice.setAmount(BigDecimal.ZERO);
            invoice.setTotalCourseFee(selectedCourse.getFee());
            invoice.setPaymentMethod(PaymentMethod.CARD);
            invoice.setStatus(PaymentStatus.PENDING);
            invoice.setTransactionRef("TXN-DE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            invoice.setPaymentDate(LocalDate.now());
            invoice.setDueDate(LocalDate.now().plusDays(14));
            invoice.setNotes("Initial tuition invoice generated upon registration.");
            paymentRepository.save(invoice);
        }

        notificationService.notify(
                user,
                "Welcome to DriveEase!",
                "Your learner portal is ready. Browse instructors and schedule your first driving session.",
                NotificationType.SYSTEM
        );

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                learner.getId()
        ));
    }

    @Transactional(readOnly = true)
    public UserSummary getCurrentUser(UserPrincipal principal) {
        return buildSummary(principal);
    }

    private UserSummary buildSummary(UserPrincipal principal) {
        Long profileId = null;
        if (principal.getRole() == Role.LEARNER) {
            profileId = learnerRepository.findByUserId(principal.getId()).map(Learner::getId).orElse(null);
        } else if (principal.getRole() == Role.INSTRUCTOR) {
            profileId = instructorRepository.findByUserId(principal.getId()).map(Instructor::getId).orElse(null);
        }
        return new UserSummary(
                principal.getId(),
                principal.getFullName(),
                principal.getEmail(),
                principal.getPhone(),
                principal.getRole(),
                profileId
        );
    }
}
