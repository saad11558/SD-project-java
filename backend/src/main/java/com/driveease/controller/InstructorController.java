package com.driveease.controller;

import com.driveease.dto.AppDtos.InstructorRequest;
import com.driveease.dto.AppDtos.InstructorResponse;
import com.driveease.entity.AvailabilityStatus;
import com.driveease.entity.Role;
import com.driveease.entity.Specialization;
import com.driveease.repository.InstructorRepository;
import com.driveease.security.UserPrincipal;
import com.driveease.service.InstructorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/instructors")
public class InstructorController {

    private final InstructorService instructorService;
    private final InstructorRepository instructorRepository;

    public InstructorController(InstructorService instructorService, InstructorRepository instructorRepository) {
        this.instructorService = instructorService;
        this.instructorRepository = instructorRepository;
    }

    @GetMapping("/public")
    public List<InstructorResponse> listPublic() {
        return instructorService.list(null, null, null);
    }

    @GetMapping
    public List<InstructorResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) AvailabilityStatus status,
            @RequestParam(required = false) Specialization specialization
    ) {
        return instructorService.list(search, status, specialization);
    }

    @GetMapping("/{id}")
    public InstructorResponse getById(@PathVariable Long id) {
        return instructorService.getById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InstructorResponse> create(@Valid @RequestBody InstructorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(instructorService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public InstructorResponse update(@PathVariable Long id, @Valid @RequestBody InstructorRequest request) {
        return instructorService.update(id, request);
    }

    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasAnyRole('ADMIN', 'INSTRUCTOR')")
    public InstructorResponse updateAvailability(
            @PathVariable Long id,
            @RequestBody Map<String, AvailabilityStatus> payload,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal.getRole() == Role.INSTRUCTOR) {
            Long myId = instructorRepository.findByUserId(principal.getId())
                    .map(i -> i.getId()).orElse(-1L);
            if (!myId.equals(id)) {
                throw new AccessDeniedException("You can only update your own availability status.");
            }
        }
        AvailabilityStatus status = payload.get("availabilityStatus");
        return instructorService.updateAvailability(id, status);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        instructorService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
