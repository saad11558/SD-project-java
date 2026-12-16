package com.driveease.repository;

import com.driveease.entity.Learner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LearnerRepository extends JpaRepository<Learner, Long> {
    Optional<Learner> findByUserId(Long userId);
    List<Learner> findByAssignedInstructorId(Long instructorId);
    long countByEnrolledCourseId(Long courseId);
    long countByAssignedInstructorId(Long instructorId);

    @Query("""
        SELECT l FROM Learner l
        JOIN FETCH l.user u
        LEFT JOIN FETCH l.enrolledCourse c
        LEFT JOIN FETCH l.assignedInstructor i
        LEFT JOIN FETCH i.user iu
        WHERE (:search IS NULL OR :search = '' OR
               LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(COALESCE(l.licensePermitNumber, '')) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY l.id DESC
    """)
    List<Learner> searchAll(@Param("search") String search);
}
