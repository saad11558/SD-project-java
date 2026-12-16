package com.driveease.controller;

import com.driveease.dto.AppDtos.LessonProgressRequest;
import com.driveease.dto.AppDtos.LessonRequest;
import com.driveease.dto.AppDtos.LessonResponse;
import com.driveease.dto.AppDtos.RescheduleRequest;
import com.driveease.entity.Lesson;
import com.driveease.entity.LessonStatus;
import com.driveease.entity.Role;
import com.driveease.repository.InstructorRepository;
import com.driveease.repository.LearnerRepository;
import com.driveease.security.UserPrincipal;
import com.driveease.service.LessonService;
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
@RequestMapping("/api/lessons")
public class LessonController {

    private final LessonService lessonService;
    private final LearnerRepository learnerRepository;
    private final InstructorRepository instructorRepository;

    public LessonController(
            LessonService lessonService,
            LearnerRepository learnerRepository,
            InstructorRepository instructorRepository
    ) {
        this.lessonService = lessonService;
        this.learnerRepository = learnerRepository;
        this.instructorRepository = instructorRepository;
    }

    @GetMapping
    public List<LessonResponse> list(
            @RequestParam(required = false) LessonStatus status,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal.getRole() == Role.LEARNER) {
            Long learnerId = learnerRepository.findByUserId(principal.getId())
                    .map(l -> l.getId()).orElse(-1L);
            return lessonService.listByLearner(learnerId);
        }
        if (principal.getRole() == Role.INSTRUCTOR) {
            Long instructorId = instructorRepository.findByUserId(principal.getId())
                    .map(i -> i.getId()).orElse(-1L);
            return lessonService.listByInstructor(instructorId);
        }
        return lessonService.listAll(status, search);
    }

    @PostMapping
    public ResponseEntity<LessonResponse> schedule(
            @Valid @RequestBody LessonRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        LessonRequest effective = request;
        if (principal.getRole() == Role.LEARNER) {
            Long myLearnerId = learnerRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new AccessDeniedException("Learner profile not found"))
                    .getId();
            effective = new LessonRequest(
                    myLearnerId,
                    request.instructorId(),
                    request.courseId(),
                    request.lessonDate(),
                    request.startTime(),
                    request.endTime(),
                    request.sessionNumber(),
                    request.topic(),
                    request.pickupLocation(),
                    LessonStatus.SCHEDULED,
                    request.progressNotes(),
                    null
            );
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(lessonService.schedule(effective));
    }

    @PutMapping("/{id}/reschedule")
    public LessonResponse reschedule(
            @PathVariable Long id,
            @Valid @RequestBody RescheduleRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyLessonAccess(id, principal);
        return lessonService.reschedule(id, request);
    }

    @PatchMapping("/{id}/cancel")
    public LessonResponse cancel(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> payload,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyLessonAccess(id, principal);
        String reason = payload != null ? payload.get("reason") : null;
        return lessonService.cancel(id, reason);
    }

    @PatchMapping("/{id}/progress")
    @PreAuthorize("hasAnyRole('ADMIN', 'INSTRUCTOR')")
    public LessonResponse updateProgress(
            @PathVariable Long id,
            @Valid @RequestBody LessonProgressRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        verifyLessonAccess(id, principal);
        return lessonService.updateProgress(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        lessonService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private void verifyLessonAccess(Long lessonId, UserPrincipal principal) {
        if (principal.getRole() == Role.ADMIN) return;
        Lesson lesson = lessonService.findEntity(lessonId);
        if (principal.getRole() == Role.LEARNER
                && !lesson.getLearner().getUser().getId().equals(principal.getId())) {
            throw new AccessDeniedException("You can only manage your own lessons.");
        }
        if (principal.getRole() == Role.INSTRUCTOR
                && !lesson.getInstructor().getUser().getId().equals(principal.getId())) {
            throw new AccessDeniedException("You can only manage lessons assigned to you.");
        }
    }
}
