package com.driveease.repository;

import com.driveease.entity.Course;
import com.driveease.entity.CourseLevel;
import com.driveease.entity.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    boolean existsByCodeIgnoreCase(String code);
    List<Course> findByActiveTrueOrderByIdAsc();
    List<Course> findByVehicleType(VehicleType vehicleType);
    List<Course> findByLevel(CourseLevel level);
    List<Course> findByVehicleTypeAndLevel(VehicleType vehicleType, CourseLevel level);
}
