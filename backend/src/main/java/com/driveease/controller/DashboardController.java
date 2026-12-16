package com.driveease.controller;

import com.driveease.dto.AppDtos.*;
import com.driveease.security.UserPrincipal;
import com.driveease.service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminDashboardResponse adminDashboard() {
        return dashboardService.getAdminDashboard();
    }

    @GetMapping("/learner")
    @PreAuthorize("hasRole('LEARNER')")
    public LearnerPortalResponse learnerPortal(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.getLearnerPortal(principal.getId());
    }

    @GetMapping("/instructor")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public InstructorPortalResponse instructorPortal(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.getInstructorPortal(principal.getId());
    }
}
