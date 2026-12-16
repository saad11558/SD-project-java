package com.driveease.service;

import com.driveease.dto.AppDtos.LessonProgressRequest;
import com.driveease.dto.AppDtos.LessonRequest;
import com.driveease.dto.AppDtos.LessonResponse;
import com.driveease.dto.AppDtos.RescheduleRequest;
import com.driveease.entity.*;
import com.driveease.exception.BadRequestException;
import com.driveease.exception.ConflictException;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class LessonService {

    private static final List<LessonStatus> ACTIVE_SLOT_STATUSES =
            List.of(LessonStatus.SCHEDULED, LessonStatus.RESCHEDULED);

    private final LessonRepository lessonRepository;
    private final LearnerRepository learnerRepository;
    private final InstructorRepository instructorRepository;
    private final CourseRepository courseRepository;
    private final LearnerService learnerService;
    private final NotificationService notificationService;

    public LessonService(
            LessonRepository lessonRepository,
            LearnerRepository learnerRepository,
            InstructorRepository instructorRepository,
            CourseRepository courseRepository,
            LearnerService learnerService,
            NotificationService notificationService
    ) {
        this.lessonRepository = lessonRepository;
        this.learnerRepository = learnerRepository;
        this.instructorRepository = instructorRepository;
        this.courseRepository = courseRepository;
        this.learnerService = learnerService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<LessonResponse> listAll(LessonStatus status, String search) {
        String q = search == null ? "" : search.trim().toLowerCase();
        return lessonRepository.findAllDetailed().stream()
                .filter(l -> status == null || l.getStatus() == status)
                .filter(l -> q.isEmpty()
                        || l.getLearner().getUser().getFullName().toLowerCase().contains(q)
                        || l.getInstructor().getUser().getFullName().toLowerCase().contains(q)
                        || l.getTopic().toLowerCase().contains(q)
                        || l.getCourse().getTitle().toLowerCase().contains(q))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LessonResponse> listByLearner(Long learnerId) {
        return lessonRepository.findByLearnerIdDetailed(learnerId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LessonResponse> listByInstructor(Long instructorId) {
        return lessonRepository.findByInstructorIdDetailed(instructorId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public LessonResponse schedule(LessonRequest req) {
        Learner learner = learnerRepository.findById(req.learnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found"));
        Instructor instructor = instructorRepository.findById(req.instructorId())
                .orElseThrow(() -> new ResourceNotFoundException("Instructor not found"));
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        validateTimeWindow(instructor, req.lessonDate(), req.startTime(), req.endTime(), learner.getId(), null);

        Lesson lesson = new Lesson();
        lesson.setLearner(learner);
        lesson.setInstructor(instructor);
        lesson.setCourse(course);
        lesson.setLessonDate(req.lessonDate());
        lesson.setStartTime(req.startTime());
        lesson.setEndTime(req.endTime());
        int nextSession = req.sessionNumber() != null && req.sessionNumber() > 0
                ? req.sessionNumber()
                : (int) lessonRepository.findByLearnerIdDetailed(learner.getId()).size() + 1;
        lesson.setSessionNumber(nextSession);
        lesson.setTopic(req.topic().trim());
        lesson.setPickupLocation(
                req.pickupLocation() != null && !req.pickupLocation().isBlank()
                        ? req.pickupLocation().trim()
                        : "DriveEase Main Campus"
        );
        lesson.setStatus(req.status() != null ? req.status() : LessonStatus.SCHEDULED);
        lesson.setProgressNotes(req.progressNotes());
        lesson.setScore(req.score());

        if (learner.getAssignedInstructor() == null) {
            learner.setAssignedInstructor(instructor);
            learnerRepository.save(learner);
        }

        Lesson saved = lessonRepository.save(lesson);

        notificationService.notify(
                learner.getUser(),
                "Lesson Scheduled",
                String.format("%s with %s on %s (%s - %s).",
                        saved.getTopic(), instructor.getUser().getFullName(),
                        saved.getLessonDate(), saved.getStartTime(), saved.getEndTime()),
                NotificationType.BOOKING
        );
        notificationService.notify(
                instructor.getUser(),
                "New Lesson Assigned",
                String.format("%s booked %s on %s (%s - %s).",
                        learner.getUser().getFullName(), saved.getTopic(),
                        saved.getLessonDate(), saved.getStartTime(), saved.getEndTime()),
                NotificationType.BOOKING
        );

        return toResponse(saved);
    }

    @Transactional
    public LessonResponse reschedule(Long id, RescheduleRequest req) {
        Lesson lesson = findEntity(id);
        if (lesson.getStatus() == LessonStatus.COMPLETED) {
            throw new BadRequestException("Completed lessons cannot be rescheduled.");
        }
        validateTimeWindow(
                lesson.getInstructor(),
                req.lessonDate(),
                req.startTime(),
                req.endTime(),
                lesson.getLearner().getId(),
                lesson.getId()
        );

        lesson.setLessonDate(req.lessonDate());
        lesson.setStartTime(req.startTime());
        lesson.setEndTime(req.endTime());
        if (req.pickupLocation() != null && !req.pickupLocation().isBlank()) {
            lesson.setPickupLocation(req.pickupLocation().trim());
        }
        if (req.progressNotes() != null) {
            lesson.setProgressNotes(req.progressNotes());
        }
        lesson.setStatus(LessonStatus.RESCHEDULED);

        Lesson saved = lessonRepository.save(lesson);
        notificationService.notify(
                lesson.getLearner().getUser(),
                "Lesson Rescheduled",
                String.format("Your session '%s' was moved to %s (%s - %s).",
                        lesson.getTopic(), saved.getLessonDate(), saved.getStartTime(), saved.getEndTime()),
                NotificationType.BOOKING
        );
        return toResponse(saved);
    }

    @Transactional
    public LessonResponse cancel(Long id, String reason) {
        Lesson lesson = findEntity(id);
        if (lesson.getStatus() == LessonStatus.COMPLETED) {
            throw new BadRequestException("Completed lessons cannot be cancelled.");
        }
        lesson.setStatus(LessonStatus.CANCELLED);
        if (reason != null && !reason.isBlank()) {
            lesson.setProgressNotes(reason.trim());
        }
        Lesson saved = lessonRepository.save(lesson);
        notificationService.notify(
                lesson.getLearner().getUser(),
                "Lesson Cancelled",
                String.format("Session '%s' on %s was cancelled.", lesson.getTopic(), lesson.getLessonDate()),
                NotificationType.BOOKING
        );
        notificationService.notify(
                lesson.getInstructor().getUser(),
                "Lesson Cancelled",
                String.format("%s's session on %s was cancelled.",
                        lesson.getLearner().getUser().getFullName(), lesson.getLessonDate()),
                NotificationType.BOOKING
        );
        return toResponse(saved);
    }

    @Transactional
    public LessonResponse updateProgress(Long id, LessonProgressRequest req) {
        Lesson lesson = findEntity(id);
        lesson.setStatus(req.status());
        if (req.progressNotes() != null) {
            lesson.setProgressNotes(req.progressNotes().trim());
        }
        lesson.setScore(req.score());
        Lesson saved = lessonRepository.save(lesson);

        learnerService.recalculateProgress(lesson.getLearner());

        if (req.status() == LessonStatus.COMPLETED) {
            notificationService.notify(
                    lesson.getLearner().getUser(),
                    "Lesson Completed & Graded",
                    String.format("You completed '%s'%s.",
                            lesson.getTopic(),
                            req.score() != null ? " with score " + req.score() + "/100" : ""),
                    NotificationType.PROGRESS
            );
        }
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        Lesson lesson = findEntity(id);
        Learner learner = lesson.getLearner();
        lessonRepository.delete(lesson);
        learnerService.recalculateProgress(learner);
    }

    private void validateTimeWindow(
            Instructor instructor,
            LocalDate date,
            LocalTime startTime,
            LocalTime endTime,
            Long learnerId,
            Long excludeLessonId
    ) {
        if (!endTime.isAfter(startTime)) {
            throw new BadRequestException("End time must be after start time.");
        }
        if (instructor.getAvailabilityStatus() == AvailabilityStatus.ON_LEAVE) {
            throw new ConflictException("Instructor " + instructor.getUser().getFullName()
                    + " is currently ON LEAVE and unavailable for booking.");
        }
        if (startTime.isBefore(instructor.getWorkingHoursStart()) || endTime.isAfter(instructor.getWorkingHoursEnd())) {
            throw new BadRequestException(String.format(
                    "Selected time is outside %s's working hours (%s - %s).",
                    instructor.getUser().getFullName(),
                    instructor.getWorkingHoursStart(),
                    instructor.getWorkingHoursEnd()
            ));
        }

        boolean instructorBusy = lessonRepository.existsInstructorConflict(
                instructor.getId(), date, startTime, endTime, ACTIVE_SLOT_STATUSES, excludeLessonId
        );
        if (instructorBusy) {
            throw new ConflictException(String.format(
                    "Double-booking prevented: Instructor %s already has a lesson on %s overlapping %s - %s.",
                    instructor.getUser().getFullName(), date, startTime, endTime
            ));
        }

        boolean learnerBusy = lessonRepository.existsLearnerConflict(
                learnerId, date, startTime, endTime, ACTIVE_SLOT_STATUSES, excludeLessonId
        );
        if (learnerBusy) {
            throw new ConflictException(String.format(
                    "Schedule conflict: Learner already has an active booking on %s overlapping %s - %s.",
                    date, startTime, endTime
            ));
        }
    }

    public Lesson findEntity(Long id) {
        return lessonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found with id: " + id));
    }

    public LessonResponse toResponse(Lesson l) {
        return new LessonResponse(
                l.getId(),
                l.getLearner().getId(),
                l.getLearner().getUser().getFullName(),
                l.getLearner().getUser().getPhone(),
                l.getInstructor().getId(),
                l.getInstructor().getUser().getFullName(),
                l.getInstructor().getVehicleAssigned(),
                l.getCourse().getId(),
                l.getCourse().getTitle(),
                l.getCourse().getVehicleType(),
                l.getLessonDate(),
                l.getStartTime(),
                l.getEndTime(),
                l.getSessionNumber(),
                l.getTopic(),
                l.getPickupLocation(),
                l.getStatus(),
                l.getProgressNotes(),
                l.getScore()
        );
    }
}
