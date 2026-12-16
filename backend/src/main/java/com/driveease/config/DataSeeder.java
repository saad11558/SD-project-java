package com.driveease.config;

import com.driveease.entity.*;
import com.driveease.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final InstructorRepository instructorRepository;
    private final LearnerRepository learnerRepository;
    private final LessonRepository lessonRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            CourseRepository courseRepository,
            InstructorRepository instructorRepository,
            LearnerRepository learnerRepository,
            LessonRepository lessonRepository,
            PaymentRepository paymentRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.instructorRepository = instructorRepository;
        this.learnerRepository = learnerRepository;
        this.lessonRepository = lessonRepository;
        this.paymentRepository = paymentRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        String encodedPassword = passwordEncoder.encode("Password123!");
        LocalDate today = LocalDate.now();

        // 1. Courses
        Course c1 = courseRepository.save(new Course(
                "CAR-BEG-101", "Car Foundation & City Driving", VehicleType.CAR, CourseLevel.BEGINNER,
                "Complete beginner curriculum covering cockpit drills, clutch control, lane discipline, roundabouts, and urban traffic confidence.",
                20, 10, new BigDecimal("499.00"), true));
        Course c2 = courseRepository.save(new Course(
                "CAR-ADV-201", "Defensive Highway & Night Mastery", VehicleType.CAR, CourseLevel.ADVANCED,
                "Advanced highway merging, wet-weather braking, night visibility, parallel & tight-bay parking, and hazard anticipation.",
                14, 7, new BigDecimal("389.00"), true));
        Course c3 = courseRepository.save(new Course(
                "CAR-BEG-102", "Automatic Transmission Fast-Track", VehicleType.CAR, CourseLevel.BEGINNER,
                "Stress-free automatic car training focused on road signs, urban intersections, hill starts, and DMV road-test readiness.",
                16, 8, new BigDecimal("449.00"), true));
        Course c4 = courseRepository.save(new Course(
                "TW-BEG-101", "Two-Wheeler Balance & Street Riding", VehicleType.TWO_WHEELER, CourseLevel.BEGINNER,
                "Essential motorcycle & scooter control: balance, figure-8 maneuvering, emergency braking, and urban commuter safety.",
                12, 6, new BigDecimal("249.00"), true));
        Course c5 = courseRepository.save(new Course(
                "TW-ADV-201", "Pro Motorcycle Cornering & Touring", VehicleType.TWO_WHEELER, CourseLevel.ADVANCED,
                "Counter-steering, progressive braking, canyon cornering lines, group riding signals, and expressway safety.",
                10, 5, new BigDecimal("299.00"), true));
        Course c6 = courseRepository.save(new Course(
                "CAR-ADV-202", "Road Test Readiness Intensive", VehicleType.CAR, CourseLevel.ADVANCED,
                "Mock driving examination routes, three-point turns, reverse bay parking, and examiner feedback scoring.",
                8, 4, new BigDecimal("229.00"), true));

        // 2. Admin User
        User admin = userRepository.save(new User(
                "Aarav Mehta", "admin@driveease.com", encodedPassword, "+1 (555) 210-1000", Role.ADMIN));

        // 3. Instructors
        Instructor i1 = createInstructor("Marcus Vance", "marcus.vance@driveease.com", "+1 (555) 210-2001",
                encodedPassword, Specialization.CAR, "INS-CA-88412", 11, AvailabilityStatus.AVAILABLE,
                "Mon - Sat", LocalTime.of(8, 0), LocalTime.of(18, 0), "2025 Honda Civic Dual-Control",
                "Former defensive driving examiner specializing in anxious beginners and urban traffic mastery.", "4.92");

        Instructor i2 = createInstructor("Elena Rostova", "elena.rostova@driveease.com", "+1 (555) 210-2002",
                encodedPassword, Specialization.BOTH, "INS-CA-77109", 8, AvailabilityStatus.AVAILABLE,
                "Mon - Fri", LocalTime.of(9, 0), LocalTime.of(17, 30), "2025 Toyota Corolla Hybrid / Yamaha MT-03",
                "Certified dual-category instructor for automatic cars and commuter motorcycles.", "4.88");

        Instructor i3 = createInstructor("Devon Brooks", "devon.brooks@driveease.com", "+1 (555) 210-2003",
                encodedPassword, Specialization.TWO_WHEELER, "INS-MC-55320", 9, AvailabilityStatus.ON_DUTY,
                "Tue - Sun", LocalTime.of(7, 30), LocalTime.of(16, 30), "2025 Kawasaki Z400 ABS",
                "MSF-certified motorcycle coach focused on precision low-speed balance and cornering.", "4.95");

        Instructor i4 = createInstructor("Priya Nair", "priya.nair@driveease.com", "+1 (555) 210-2004",
                encodedPassword, Specialization.CAR, "INS-CA-99231", 6, AvailabilityStatus.AVAILABLE,
                "Mon - Sat", LocalTime.of(10, 0), LocalTime.of(19, 0), "2025 Hyundai Elantra Dual-Control",
                "Patient, structured coach with a 96% first-attempt DMV pass rate.", "4.85");

        Instructor i5 = createInstructor("Carlos Mendez", "carlos.mendez@driveease.com", "+1 (555) 210-2005",
                encodedPassword, Specialization.BOTH, "INS-CA-66418", 14, AvailabilityStatus.ON_LEAVE,
                "Wed - Sun", LocalTime.of(8, 0), LocalTime.of(17, 0), "2025 Mazda3 Sedan / Honda CB300R",
                "Senior fleet trainer specializing in highway defensive tactics and road-test preparation.", "4.90");

        // 4. Learners
        Learner l1 = createLearner("Sophia Chen", "sophia.chen@driveease.com", "+1 (555) 340-3001", encodedPassword,
                LocalDate.of(2003, 4, 14), "420 Pinecrest Ave, Suite 4B", "LP-2026-9011",
                VehicleType.CAR, c1, i1, today.minusDays(45), 60, LearnerStatus.ACTIVE);

        Learner l2 = createLearner("Liam OConnor", "liam.oconnor@driveease.com", "+1 (555) 340-3002", encodedPassword,
                LocalDate.of(2001, 8, 22), "118 Oakridge Blvd", "LP-2026-9012",
                VehicleType.CAR, c2, i2, today.minusDays(38), 71, LearnerStatus.ACTIVE);

        Learner l3 = createLearner("Maya Patel", "maya.patel@driveease.com", "+1 (555) 340-3003", encodedPassword,
                LocalDate.of(2004, 1, 30), "89 Maplewood Lane", "LP-2026-9013",
                VehicleType.TWO_WHEELER, c4, i3, today.minusDays(28), 50, LearnerStatus.ACTIVE);

        Learner l4 = createLearner("Noah Williams", "noah.williams@driveease.com", "+1 (555) 340-3004", encodedPassword,
                LocalDate.of(1999, 11, 9), "742 Harbor View Rd", "LP-2026-9014",
                VehicleType.CAR, c3, i4, today.minusDays(22), 38, LearnerStatus.ACTIVE);

        Learner l5 = createLearner("Zoe Kim", "zoe.kim@driveease.com", "+1 (555) 340-3005", encodedPassword,
                LocalDate.of(2002, 6, 19), "305 Sunset Terrace", "LP-2026-9015",
                VehicleType.TWO_WHEELER, c5, i3, today.minusMonths(2), 100, LearnerStatus.COMPLETED);

        Learner l6 = createLearner("Ethan Alvarez", "ethan.alvarez@driveease.com", "+1 (555) 340-3006", encodedPassword,
                LocalDate.of(2000, 2, 27), "612 Cedar Park Way", "LP-2026-9016",
                VehicleType.CAR, c1, i1, today.minusDays(15), 20, LearnerStatus.ACTIVE);

        Learner l7 = createLearner("Hannah Brooks", "hannah.brooks@driveease.com", "+1 (555) 340-3007", encodedPassword,
                LocalDate.of(2003, 9, 3), "54 Willow Creek Dr", "LP-2026-9017",
                VehicleType.CAR, c6, i4, today.minusDays(10), 25, LearnerStatus.ACTIVE);

        Learner l8 = createLearner("Kabir Sharma", "kabir.sharma@driveease.com", "+1 (555) 340-3008", encodedPassword,
                LocalDate.of(1998, 12, 15), "910 Metro Plaza Apt 12", "LP-2026-9018",
                VehicleType.TWO_WHEELER, c4, i2, today.minusDays(6), 17, LearnerStatus.ACTIVE);

        // 5. Lessons
        lessonRepository.saveAll(List.of(
                buildLesson(l1, i1, c1, today.minusDays(18), LocalTime.of(9, 0), LocalTime.of(11, 0), 1,
                        "Cockpit Drill, Mirrors & Smooth Starts", "DriveEase Main Campus", LessonStatus.COMPLETED,
                        "Great pedal sensitivity and mirror checks.", 88),
                buildLesson(l1, i1, c1, today.minusDays(10), LocalTime.of(9, 0), LocalTime.of(11, 0), 2,
                        "Urban Intersections & Lane Changes", "420 Pinecrest Ave", LessonStatus.COMPLETED,
                        "Confident blind-spot checks during lane merges.", 91),
                buildLesson(l1, i1, c1, today.plusDays(2), LocalTime.of(10, 0), LocalTime.of(12, 0), 3,
                        "Parallel Parking & Three-Point Turns", "Downtown Practice Zone", LessonStatus.SCHEDULED,
                        null, null),
                buildLesson(l2, i2, c2, today.minusDays(14), LocalTime.of(14, 0), LocalTime.of(16, 0), 4,
                        "Highway Merging & Speed Matching", "DriveEase North Lot", LessonStatus.COMPLETED,
                        "Smooth acceleration on short on-ramps.", 93),
                buildLesson(l2, i2, c2, today.plusDays(3), LocalTime.of(14, 0), LocalTime.of(16, 0), 5,
                        "Night Driving & Glare Management", "118 Oakridge Blvd", LessonStatus.SCHEDULED,
                        null, null),
                buildLesson(l3, i3, c4, today.minusDays(11), LocalTime.of(8, 0), LocalTime.of(10, 0), 2,
                        "Clutch Friction Zone & Figure-8 Cones", "MotorTrack Training Pad", LessonStatus.COMPLETED,
                        "Clean throttle modulation in tight turns.", 89),
                buildLesson(l3, i3, c4, today.plusDays(1), LocalTime.of(9, 0), LocalTime.of(11, 0), 3,
                        "Emergency Braking & Swerve Drills", "MotorTrack Training Pad", LessonStatus.RESCHEDULED,
                        "Moved to morning slot per weather update.", null),
                buildLesson(l4, i4, c3, today.minusDays(7), LocalTime.of(11, 0), LocalTime.of(13, 0), 2,
                        "Roundabouts & Pedestrian Right-of-Way", "742 Harbor View Rd", LessonStatus.COMPLETED,
                        "Needs slightly earlier braking before crosswalks.", 84),
                buildLesson(l4, i4, c3, today.plusDays(4), LocalTime.of(11, 0), LocalTime.of(13, 0), 3,
                        "Hill Starts & Multi-Lane Arterials", "742 Harbor View Rd", LessonStatus.SCHEDULED,
                        null, null),
                buildLesson(l5, i3, c5, today.minusDays(25), LocalTime.of(8, 0), LocalTime.of(10, 0), 5,
                        "Final Touring Assessment & Counter-Steering", "Ridgeway Scenic Loop", LessonStatus.COMPLETED,
                        "Passed final assessment with distinction.", 97),
                buildLesson(l6, i1, c1, today.minusDays(4), LocalTime.of(15, 0), LocalTime.of(17, 0), 1,
                        "Basic Steering Control & Residential Streets", "612 Cedar Park Way", LessonStatus.COMPLETED,
                        "Steady steering wheel posture.", 86),
                buildLesson(l6, i1, c1, today, LocalTime.of(15, 0), LocalTime.of(17, 0), 2,
                        "Traffic Signals & Right/Left Turns", "612 Cedar Park Way", LessonStatus.SCHEDULED,
                        null, null),
                buildLesson(l7, i4, c6, today.minusDays(2), LocalTime.of(13, 0), LocalTime.of(15, 0), 1,
                        "Mock Exam Route A & Reverse Bay Parking", "54 Willow Creek Dr", LessonStatus.CANCELLED,
                        "Learner requested cancellation due to schedule conflict.", null),
                buildLesson(l8, i2, c4, today.plusDays(5), LocalTime.of(10, 0), LocalTime.of(12, 0), 1,
                        "Helmet Fit, Balance & Throttle Control", "DriveEase Main Campus", LessonStatus.SCHEDULED,
                        null, null)
        ));

        // 6. Payments (spread across recent months for interactive charts)
        paymentRepository.saveAll(List.of(
                buildPayment(l1, c1, "499.00", "499.00", PaymentMethod.CARD, PaymentStatus.PAID,
                        "TXN-DE-2026-001", today.minusMonths(2).withDayOfMonth(10), today.minusMonths(2).withDayOfMonth(10), "Full upfront tuition settled."),
                buildPayment(l2, c2, "389.00", "389.00", PaymentMethod.UPI, PaymentStatus.PAID,
                        "TXN-DE-2026-002", today.minusMonths(1).withDayOfMonth(14), today.minusMonths(1).withDayOfMonth(14), "Highway Mastery course full payment."),
                buildPayment(l3, c4, "150.00", "249.00", PaymentMethod.CARD, PaymentStatus.PARTIAL,
                        "TXN-DE-2026-003", today.minusDays(24), today.plusDays(7), "Installment 1 of 2; $99 remaining."),
                buildPayment(l4, c3, "449.00", "449.00", PaymentMethod.BANK_TRANSFER, PaymentStatus.PAID,
                        "TXN-DE-2026-004", today.minusDays(19), today.minusDays(19), "Wire transfer verified."),
                buildPayment(l5, c5, "299.00", "299.00", PaymentMethod.CARD, PaymentStatus.PAID,
                        "TXN-DE-2026-005", today.minusMonths(3).withDayOfMonth(18), today.minusMonths(3).withDayOfMonth(18), "Course completed and paid in full."),
                buildPayment(l6, c1, "0.00", "499.00", PaymentMethod.CASH, PaymentStatus.PENDING,
                        "TXN-DE-2026-006", today.minusDays(12), today.plusDays(10), "Invoice issued; awaiting payment."),
                buildPayment(l7, c6, "229.00", "229.00", PaymentMethod.UPI, PaymentStatus.PAID,
                        "TXN-DE-2026-007", today.minusDays(9), today.minusDays(9), "Intensive road test pack paid."),
                buildPayment(l8, c4, "100.00", "249.00", PaymentMethod.CARD, PaymentStatus.PARTIAL,
                        "TXN-DE-2026-008", today.minusDays(5), today.plusDays(14), "Deposit received; balance $149 due.")
        ));

        // 7. Notifications
        notificationRepository.saveAll(List.of(
                new Notification(admin, "Pending Tuition Follow-Up",
                        "Ethan Alvarez has a pending balance of $499.00 for Car Foundation & City Driving.", NotificationType.PAYMENT),
                new Notification(admin, "Lesson Rescheduled",
                        "Maya Patel session #3 with Devon Brooks was rescheduled.", NotificationType.BOOKING),
                new Notification(l1.getUser(), "Upcoming Driving Lesson",
                        "Your next session (Parallel Parking & Three-Point Turns) with Marcus Vance is scheduled soon.", NotificationType.BOOKING),
                new Notification(l1.getUser(), "Progress Updated",
                        "You earned a score of 91/100 on Urban Intersections & Lane Changes!", NotificationType.PROGRESS),
                new Notification(i1.getUser(), "Today's Schedule Reminder",
                        "You have Traffic Signals & Right/Left Turns with Ethan Alvarez at 15:00.", NotificationType.BOOKING)
        ));
    }

    private Instructor createInstructor(
            String fullName, String email, String phone, String passwordHash,
            Specialization spec, String license, int exp, AvailabilityStatus status,
            String days, LocalTime start, LocalTime end, String vehicle, String bio, String rating
    ) {
        User u = userRepository.save(new User(fullName, email, passwordHash, phone, Role.INSTRUCTOR));
        Instructor ins = new Instructor();
        ins.setUser(u);
        ins.setSpecialization(spec);
        ins.setLicenseNumber(license);
        ins.setExperienceYears(exp);
        ins.setAvailabilityStatus(status);
        ins.setWorkingDays(days);
        ins.setWorkingHoursStart(start);
        ins.setWorkingHoursEnd(end);
        ins.setVehicleAssigned(vehicle);
        ins.setBio(bio);
        ins.setRating(new BigDecimal(rating));
        return instructorRepository.save(ins);
    }

    private Learner createLearner(
            String fullName, String email, String phone, String passwordHash,
            LocalDate dob, String address, String permit, VehicleType vehicleType,
            Course course, Instructor instructor, LocalDate enrolledOn, int progress, LearnerStatus status
    ) {
        User u = userRepository.save(new User(fullName, email, passwordHash, phone, Role.LEARNER));
        Learner lr = new Learner();
        lr.setUser(u);
        lr.setDateOfBirth(dob);
        lr.setAddress(address);
        lr.setLicensePermitNumber(permit);
        lr.setPreferredVehicleType(vehicleType);
        lr.setEnrolledCourse(course);
        lr.setAssignedInstructor(instructor);
        lr.setEnrollmentDate(enrolledOn);
        lr.setProgressPercentage(progress);
        lr.setStatus(status);
        return learnerRepository.save(lr);
    }

    private Lesson buildLesson(
            Learner learner, Instructor instructor, Course course, LocalDate date,
            LocalTime start, LocalTime end, int sessionNo, String topic,
            String pickup, LessonStatus status, String notes, Integer score
    ) {
        Lesson l = new Lesson();
        l.setLearner(learner);
        l.setInstructor(instructor);
        l.setCourse(course);
        l.setLessonDate(date);
        l.setStartTime(start);
        l.setEndTime(end);
        l.setSessionNumber(sessionNo);
        l.setTopic(topic);
        l.setPickupLocation(pickup);
        l.setStatus(status);
        l.setProgressNotes(notes);
        l.setScore(score);
        return l;
    }

    private Payment buildPayment(
            Learner learner, Course course, String amount, String totalFee,
            PaymentMethod method, PaymentStatus status, String ref,
            LocalDate payDate, LocalDate dueDate, String notes
    ) {
        Payment p = new Payment();
        p.setLearner(learner);
        p.setCourse(course);
        p.setAmount(new BigDecimal(amount));
        p.setTotalCourseFee(new BigDecimal(totalFee));
        p.setPaymentMethod(method);
        p.setStatus(status);
        p.setTransactionRef(ref);
        p.setPaymentDate(payDate);
        p.setDueDate(dueDate);
        p.setNotes(notes);
        return p;
    }
}
