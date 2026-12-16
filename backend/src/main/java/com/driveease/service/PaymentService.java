package com.driveease.service;

import com.driveease.dto.AppDtos.PaymentRequest;
import com.driveease.dto.AppDtos.PaymentResponse;
import com.driveease.entity.*;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.CourseRepository;
import com.driveease.repository.LearnerRepository;
import com.driveease.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final LearnerRepository learnerRepository;
    private final CourseRepository courseRepository;
    private final NotificationService notificationService;

    public PaymentService(
            PaymentRepository paymentRepository,
            LearnerRepository learnerRepository,
            CourseRepository courseRepository,
            NotificationService notificationService
    ) {
        this.paymentRepository = paymentRepository;
        this.learnerRepository = learnerRepository;
        this.courseRepository = courseRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> listAll(PaymentStatus status, String search) {
        String q = search == null ? "" : search.trim().toLowerCase();
        return paymentRepository.findAllDetailed().stream()
                .filter(p -> status == null || p.getStatus() == status)
                .filter(p -> q.isEmpty()
                        || p.getLearner().getUser().getFullName().toLowerCase().contains(q)
                        || p.getTransactionRef().toLowerCase().contains(q)
                        || p.getCourse().getTitle().toLowerCase().contains(q))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> listByLearner(Long learnerId) {
        return paymentRepository.findByLearnerIdDetailed(learnerId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public PaymentResponse create(PaymentRequest req) {
        Learner learner = learnerRepository.findById(req.learnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found"));
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        Payment payment = new Payment();
        payment.setLearner(learner);
        payment.setCourse(course);
        BigDecimal totalFee = req.totalCourseFee() != null ? req.totalCourseFee() : course.getFee();
        payment.setTotalCourseFee(totalFee);
        payment.setAmount(req.amount());
        payment.setPaymentMethod(req.paymentMethod());
        payment.setStatus(resolveStatus(req.status(), req.amount(), totalFee));
        payment.setTransactionRef("TXN-DE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setPaymentDate(req.paymentDate() != null ? req.paymentDate() : LocalDate.now());
        payment.setDueDate(req.dueDate());
        payment.setNotes(req.notes());

        Payment saved = paymentRepository.save(payment);
        notificationService.notify(
                learner.getUser(),
                "Payment Recorded",
                String.format("Payment %s of $%.2f for %s (%s).",
                        saved.getTransactionRef(), saved.getAmount(), course.getTitle(), saved.getStatus()),
                NotificationType.PAYMENT
        );
        return toResponse(saved);
    }

    @Transactional
    public PaymentResponse update(Long id, PaymentRequest req) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        Learner learner = learnerRepository.findById(req.learnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found"));
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        payment.setLearner(learner);
        payment.setCourse(course);
        BigDecimal totalFee = req.totalCourseFee() != null ? req.totalCourseFee() : course.getFee();
        payment.setTotalCourseFee(totalFee);
        payment.setAmount(req.amount());
        payment.setPaymentMethod(req.paymentMethod());
        payment.setStatus(resolveStatus(req.status(), req.amount(), totalFee));
        if (req.paymentDate() != null) payment.setPaymentDate(req.paymentDate());
        payment.setDueDate(req.dueDate());
        payment.setNotes(req.notes());

        return toResponse(paymentRepository.save(payment));
    }

    @Transactional
    public void delete(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        paymentRepository.delete(payment);
    }

    private PaymentStatus resolveStatus(PaymentStatus requested, BigDecimal amount, BigDecimal totalFee) {
        if (requested != null) return requested;
        if (amount.compareTo(BigDecimal.ZERO) <= 0) return PaymentStatus.PENDING;
        if (amount.compareTo(totalFee) >= 0) return PaymentStatus.PAID;
        return PaymentStatus.PARTIAL;
    }

    public PaymentResponse toResponse(Payment p) {
        BigDecimal remaining = p.getTotalCourseFee().subtract(p.getAmount()).max(BigDecimal.ZERO);
        return new PaymentResponse(
                p.getId(),
                p.getLearner().getId(),
                p.getLearner().getUser().getFullName(),
                p.getLearner().getUser().getEmail(),
                p.getCourse().getId(),
                p.getCourse().getTitle(),
                p.getCourse().getCode(),
                p.getAmount(),
                p.getTotalCourseFee(),
                remaining,
                p.getPaymentMethod(),
                p.getStatus(),
                p.getTransactionRef(),
                p.getPaymentDate(),
                p.getDueDate(),
                p.getNotes()
        );
    }
}
