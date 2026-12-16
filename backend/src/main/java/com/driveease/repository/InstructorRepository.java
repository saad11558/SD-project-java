package com.driveease.repository;

import com.driveease.entity.AvailabilityStatus;
import com.driveease.entity.Instructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InstructorRepository extends JpaRepository<Instructor, Long> {
    Optional<Instructor> findByUserId(Long userId);
    boolean existsByLicenseNumberIgnoreCase(String licenseNumber);
    List<Instructor> findByAvailabilityStatus(AvailabilityStatus status);

    @Query("""
        SELECT i FROM Instructor i
        JOIN FETCH i.user u
        WHERE (:search IS NULL OR :search = '' OR
               LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(i.licenseNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(i.vehicleAssigned) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY i.id DESC
    """)
    List<Instructor> searchAll(@Param("search") String search);
}
