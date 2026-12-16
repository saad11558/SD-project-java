package com.driveease.service;

import com.driveease.dto.AppDtos.*;
import com.driveease.entity.*;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class DashboardService {

    private final LearnerRepository learnerRepository;
    private final InstructorRepository instructorRepository;
    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final PaymentRepository paymentRepository;
    private final LearnerService learnerService;
    private final InstructorService instructorService;
    private final CourseService courseService;
    private final LessonService lessonService;
    private final PaymentService paymentService;

    public DashboardService(
            LearnerRepository learnerRepository,
            InstructorRepository instructorRepository,
            LessonRepository lessonRepository,
            CourseRepository courseRepository,
            PaymentRepository paymentRepository,
            LearnerService learnerService,
            InstructorService instructorService,
            CourseService courseService,
            LessonService lessonService,
            PaymentService paymentService
    ) {
        this.learnerRepository = learnerRepository;
        this.instructorRepository = instructorRepository;
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
        this.paymentRepository = paymentRepository;
        this.learnerService = learnerService;
        this.instructorService = instructorService;
        this.courseService = courseService;
        this.lessonService = lessonService;
        this.paymentService = paymentService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        List<Learner> allLearners = learnerRepository.findAll();
        List<Instructor> allInstructors = instructorRepository.findAll();
        List<Lesson> allLessons = lessonRepository.findAllDetailed();
        List<Payment> allPayments = paymentRepository.findAllDetailed();
        List<Course> allCourses = courseRepository.findAll();

        long activeLearners = allLearners.stream().filter(l -> l.getStatus() == LearnerStatus.ACTIVE).count();
        long availableInstructors = allInstructors.stream()
                .filter(i -> i.getAvailabilityStatus() == AvailabilityStatus.AVAILABLE).count();
        long scheduledBookings = allLessons.stream()
                .filter(l -> l.getStatus() == LessonStatus.SCHEDULED || l.getStatus() == LessonStatus.RESCHEDULED)
                .count();
        long completedLessons = allLessons.stream()
                .filter(l -> l.getStatus() == LessonStatus.COMPLETED).count();
        long activeCourses = allCourses.stream().filter(Course::isActive).count();

        BigDecimal totalRevenue = paymentRepository.sumCollectedRevenue();
        BigDecimal pendingRevenue = paymentRepository.sumPendingDues();

        // Monthly revenue chart for last 4 months + current month
        Map<YearMonth, BigDecimal> collectedByMonth = new LinkedHashMap<>();
        Map<YearMonth, BigDecimal> pendingByMonth = new LinkedHashMap<>();
        YearMonth currentYm = YearMonth.now();
        for (int i = 3; i >= 0; i--) {
            YearMonth ym = currentYm.minusMonths(i);
            collectedByMonth.put(ym, BigDecimal.ZERO);
            pendingByMonth.put(ym, BigDecimal.ZERO);
        }
        for (Payment p : allPayments) {
            YearMonth ym = YearMonth.from(p.getPaymentDate());
            if (collectedByMonth.containsKey(ym)) {
                if (p.getStatus() == PaymentStatus.PAID || p.getStatus() == PaymentStatus.PARTIAL) {
                    collectedByMonth.put(ym, collectedByMonth.get(ym).add(p.getAmount()));
                }
                if (p.getStatus() == PaymentStatus.PENDING || p.getStatus() == PaymentStatus.PARTIAL) {
                    BigDecimal due = p.getTotalCourseFee().subtract(p.getAmount()).max(BigDecimal.ZERO);
                    pendingByMonth.put(ym, pendingByMonth.get(ym).add(due));
                }
            }
        }
        List<MonthlyRevenuePoint> revenueChart = collectedByMonth.keySet().stream()
                .map(ym -> new MonthlyRevenuePoint(
                        ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + ym.getYear(),
                        collectedByMonth.get(ym),
                        pendingByMonth.get(ym)
                ))
                .toList();

        List<CategoryCountPoint> lessonsByStatus = Arrays.stream(LessonStatus.values())
                .map(st -> new CategoryCountPoint(
                        st.name(),
                        allLessons.stream().filter(l -> l.getStatus() == st).count()
                ))
                .toList();

        List<CategoryCountPoint> enrollmentsByCourse = allCourses.stream()
                .map(c -> new CategoryCountPoint(
                        c.getCode(),
                        learnerRepository.countByEnrolledCourseId(c.getId())
                ))
                .toList();

        List<LessonResponse> recentBookings = allLessons.stream()
                .limit(6)
                .map(lessonService::toResponse)
                .toList();

        List<InstructorResponse> instructorSnapshot = allInstructors.stream()
                .map(instructorService::toResponse)
                .toList();

        return new AdminDashboardResponse(
                allLearners.size(),
                activeLearners,
                allInstructors.size(),
                availableInstructors,
                allLessons.size(),
                scheduledBookings,
                completedLessons,
                activeCourses,
                totalRevenue,
                pendingRevenue,
                revenueChart,
                lessonsByStatus,
                enrollmentsByCourse,
                recentBookings,
                instructorSnapshot
        );
    }

    @Transactional(readOnly = true)
    public LearnerPortalResponse getLearnerPortal(Long userId) {
        Learner learner = learnerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Learner profile not found"));

        LearnerResponse profile = learnerService.toResponse(learner);
        InstructorResponse assignedInstructor = learner.getAssignedInstructor() != null
                ? instructorService.toResponse(learner.getAssignedInstructor())
                : null;
        CourseResponse enrolledCourse = learner.getEnrolledCourse() != null
                ? courseService.toResponse(learner.getEnrolledCourse())
                : null;
        List<LessonResponse> lessons = lessonService.listByLearner(learner.getId());
        List<PaymentResponse> payments = paymentService.listByLearner(learner.getId());

        BigDecimal totalPaid = payments.stream()
                .filter(p -> p.status() == PaymentStatus.PAID || p.status() == PaymentStatus.PARTIAL)
                .map(PaymentResponse::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalDue = payments.stream()
                .filter(p -> p.status() == PaymentStatus.PENDING || p.status() == PaymentStatus.PARTIAL)
                .map(PaymentResponse::remainingBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new LearnerPortalResponse(
                profile, assignedInstructor, enrolledCourse, lessons, payments, totalPaid, totalDue
        );
    }

    @Transactional(readOnly = true)
    public InstructorPortalResponse getInstructorPortal(Long userId) {
        Instructor instructor = instructorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Instructor profile not found"));

        InstructorResponse profile = instructorService.toResponse(instructor);
        List<LearnerResponse> assignedLearners = learnerService.listByInstructor(instructor.getId());
        List<LessonResponse> schedule = lessonService.listByInstructor(instructor.getId());

        LocalDate today = LocalDate.now();
        long todayCount = schedule.stream()
                .filter(l -> l.lessonDate().equals(today) && l.status() != LessonStatus.CANCELLED)
                .count();
        long completedCount = schedule.stream()
                .filter(l -> l.status() == LessonStatus.COMPLETED)
                .count();
        long scheduledCount = schedule.stream()
                .filter(l -> l.status() == LessonStatus.SCHEDULED || l.status() == LessonStatus.RESCHEDULED)
                .count();

        return new InstructorPortalResponse(
                profile, assignedLearners, schedule, todayCount, completedCount, scheduledCount
        );
    }
}
