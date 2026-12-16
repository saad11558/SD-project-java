package com.driveease.repository;

import com.driveease.entity.Lesson;
import com.driveease.entity.LessonStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, Long> {

    @Query("""
        SELECT l FROM Lesson l
        JOIN FETCH l.learner lr
        JOIN FETCH lr.user lu
        JOIN FETCH l.instructor ins
        JOIN FETCH ins.user iu
        JOIN FETCH l.course c
        ORDER BY l.lessonDate DESC, l.startTime DESC
    """)
    List<Lesson> findAllDetailed();

    @Query("""
        SELECT l FROM Lesson l
        JOIN FETCH l.learner lr
        JOIN FETCH lr.user lu
        JOIN FETCH l.instructor ins
        JOIN FETCH ins.user iu
        JOIN FETCH l.course c
        WHERE lr.id = :learnerId
        ORDER BY l.lessonDate DESC, l.startTime DESC
    """)
    List<Lesson> findByLearnerIdDetailed(@Param("learnerId") Long learnerId);

    @Query("""
        SELECT l FROM Lesson l
        JOIN FETCH l.learner lr
        JOIN FETCH lr.user lu
        JOIN FETCH l.instructor ins
        JOIN FETCH ins.user iu
        JOIN FETCH l.course c
        WHERE ins.id = :instructorId
        ORDER BY l.lessonDate ASC, l.startTime ASC
    """)
    List<Lesson> findByInstructorIdDetailed(@Param("instructorId") Long instructorId);

    @Query("""
        SELECT COUNT(l) > 0 FROM Lesson l
        WHERE l.instructor.id = :instructorId
          AND l.lessonDate = :lessonDate
          AND l.status IN :activeStatuses
          AND (:excludeLessonId IS NULL OR l.id <> :excludeLessonId)
          AND l.startTime < :endTime
          AND l.endTime > :startTime
    """)
    boolean existsInstructorConflict(
            @Param("instructorId") Long instructorId,
            @Param("lessonDate") LocalDate lessonDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("activeStatuses") List<LessonStatus> activeStatuses,
            @Param("excludeLessonId") Long excludeLessonId
    );

    @Query("""
        SELECT COUNT(l) > 0 FROM Lesson l
        WHERE l.learner.id = :learnerId
          AND l.lessonDate = :lessonDate
          AND l.status IN :activeStatuses
          AND (:excludeLessonId IS NULL OR l.id <> :excludeLessonId)
          AND l.startTime < :endTime
          AND l.endTime > :startTime
    """)
    boolean existsLearnerConflict(
            @Param("learnerId") Long learnerId,
            @Param("lessonDate") LocalDate lessonDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("activeStatuses") List<LessonStatus> activeStatuses,
            @Param("excludeLessonId") Long excludeLessonId
    );

    long countByStatus(LessonStatus status);
    long countByLearnerIdAndStatus(Long learnerId, LessonStatus status);
    long countByInstructorId(Long instructorId);
    long countByInstructorIdAndStatus(Long instructorId, LessonStatus status);
}
