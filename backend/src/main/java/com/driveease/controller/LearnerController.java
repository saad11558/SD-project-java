package com.driveease.controller;

import com.driveease.dto.AppDtos.LearnerRequest;
import com.driveease.dto.AppDtos.LearnerResponse;
import com.driveease.entity.LearnerStatus;
import com.driveease.entity.Role;
import com.driveease.entity.VehicleType;
import com.driveease.repository.LearnerRepository;
import com.driveease.security.UserPrincipal;
import com.driveease.service.LearnerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/learners")
public class LearnerController {

    private final LearnerService learnerService;
    private final LearnerRepository learnerRepository;

    public LearnerController(LearnerService learnerService, LearnerRepository learnerRepository) {
        this.learnerService = learnerService;
        this.learnerRepository = learnerRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INSTRUCTOR')")
    public List<LearnerResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) LearnerStatus status,
            @RequestParam(required = false) VehicleType vehicleType
    ) {
        return learnerService.list(search, status, vehicleType);
    }

    @GetMapping("/{id}")
    public LearnerResponse getById(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        if (principal.getRole() == Role.LEARNER) {
            Long myLearnerId = learnerRepository.findByUserId(principal.getId())
                    .map(l -> l.getId()).orElse(-1L);
            if (!myLearnerId.equals(id)) {
                throw new AccessDeniedException("Cannot view another learner's profile.");
            }
        }
        return learnerService.getById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LearnerResponse> create(@Valid @RequestBody LearnerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(learnerService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public LearnerResponse update(@PathVariable Long id, @Valid @RequestBody LearnerRequest request) {
        return learnerService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        learnerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
