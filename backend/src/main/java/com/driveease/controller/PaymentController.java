package com.driveease.controller;

import com.driveease.dto.AppDtos.PaymentRequest;
import com.driveease.dto.AppDtos.PaymentResponse;
import com.driveease.entity.PaymentStatus;
import com.driveease.entity.Role;
import com.driveease.repository.LearnerRepository;
import com.driveease.security.UserPrincipal;
import com.driveease.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final LearnerRepository learnerRepository;

    public PaymentController(PaymentService paymentService, LearnerRepository learnerRepository) {
        this.paymentService = paymentService;
        this.learnerRepository = learnerRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LEARNER')")
    public List<PaymentResponse> list(
            @RequestParam(required = false) PaymentStatus status,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal.getRole() == Role.LEARNER) {
            Long learnerId = learnerRepository.findByUserId(principal.getId())
                    .map(l -> l.getId()).orElse(-1L);
            return paymentService.listByLearner(learnerId);
        }
        return paymentService.listAll(status, search);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LEARNER')")
    public ResponseEntity<PaymentResponse> create(
            @Valid @RequestBody PaymentRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        PaymentRequest effective = request;
        if (principal.getRole() == Role.LEARNER) {
            Long myLearnerId = learnerRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new AccessDeniedException("Learner profile not found"))
                    .getId();
            effective = new PaymentRequest(
                    myLearnerId,
                    request.courseId(),
                    request.amount(),
                    request.totalCourseFee(),
                    request.paymentMethod(),
                    null,
                    request.paymentDate(),
                    request.dueDate(),
                    request.notes()
            );
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.create(effective));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse update(@PathVariable Long id, @Valid @RequestBody PaymentRequest request) {
        return paymentService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        paymentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
