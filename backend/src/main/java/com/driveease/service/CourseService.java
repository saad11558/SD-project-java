package com.driveease.service;

import com.driveease.dto.AppDtos.CourseRequest;
import com.driveease.dto.AppDtos.CourseResponse;
import com.driveease.entity.Course;
import com.driveease.entity.CourseLevel;
import com.driveease.entity.VehicleType;
import com.driveease.exception.ConflictException;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.repository.CourseRepository;
import com.driveease.repository.LearnerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final LearnerRepository learnerRepository;

    public CourseService(CourseRepository courseRepository, LearnerRepository learnerRepository) {
        this.courseRepository = courseRepository;
        this.learnerRepository = learnerRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> listCourses(VehicleType vehicleType, CourseLevel level, String search) {
        List<Course> courses;
        if (vehicleType != null && level != null) {
            courses = courseRepository.findByVehicleTypeAndLevel(vehicleType, level);
        } else if (vehicleType != null) {
            courses = courseRepository.findByVehicleType(vehicleType);
        } else if (level != null) {
            courses = courseRepository.findByLevel(level);
        } else {
            courses = courseRepository.findAll();
        }

        String q = search == null ? "" : search.trim().toLowerCase();
        return courses.stream()
                .filter(c -> q.isEmpty()
                        || c.getTitle().toLowerCase().contains(q)
                        || c.getCode().toLowerCase().contains(q)
                        || c.getDescription().toLowerCase().contains(q))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    @Transactional
    public CourseResponse create(CourseRequest req) {
        if (courseRepository.existsByCodeIgnoreCase(req.code().trim())) {
            throw new ConflictException("Course code '" + req.code().trim() + "' already exists.");
        }
        Course course = new Course(
                req.code().trim().toUpperCase(),
                req.title().trim(),
                req.vehicleType(),
                req.level(),
                req.description().trim(),
                req.totalHours(),
                req.totalSessions(),
                req.fee(),
                req.active() == null || req.active()
        );
        return toResponse(courseRepository.save(course));
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest req) {
        Course course = findEntity(id);
        String nextCode = req.code().trim().toUpperCase();
        if (!course.getCode().equalsIgnoreCase(nextCode) && courseRepository.existsByCodeIgnoreCase(nextCode)) {
            throw new ConflictException("Course code '" + nextCode + "' is already used by another course.");
        }
        course.setCode(nextCode);
        course.setTitle(req.title().trim());
        course.setVehicleType(req.vehicleType());
        course.setLevel(req.level());
        course.setDescription(req.description().trim());
        course.setTotalHours(req.totalHours());
        course.setTotalSessions(req.totalSessions());
        course.setFee(req.fee());
        if (req.active() != null) {
            course.setActive(req.active());
        }
        return toResponse(courseRepository.save(course));
    }

    @Transactional
    public void delete(Long id) {
        Course course = findEntity(id);
        courseRepository.delete(course);
    }

    public Course findEntity(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }

    public CourseResponse toResponse(Course c) {
        return new CourseResponse(
                c.getId(),
                c.getCode(),
                c.getTitle(),
                c.getVehicleType(),
                c.getLevel(),
                c.getDescription(),
                c.getTotalHours(),
                c.getTotalSessions(),
                c.getFee(),
                c.isActive(),
                learnerRepository.countByEnrolledCourseId(c.getId())
        );
    }
}
