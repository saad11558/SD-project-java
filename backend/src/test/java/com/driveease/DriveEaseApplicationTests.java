package com.driveease;

import com.driveease.dto.AppDtos.LessonRequest;
import com.driveease.dto.AuthDtos.LoginRequest;
import com.driveease.dto.AuthDtos.RegisterRequest;
import com.driveease.entity.LessonStatus;
import com.driveease.entity.VehicleType;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class DriveEaseApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @Order(1)
    void adminLoginAndDashboardLoads() throws Exception {
        String token = loginAndGetToken("admin@driveease.com", "Password123!");
        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLearners").value(8))
                .andExpect(jsonPath("$.totalInstructors").value(5));
    }

    @Test
    void learnerCannotAccessAdminDashboard() throws Exception {
        String token = loginAndGetToken("sophia.chen@driveease.com", "Password123!");
        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void registerLearnerCreatesAccountAndReturnsToken() throws Exception {
        RegisterRequest req = new RegisterRequest(
                "Alex Rivera",
                "alex.rivera@example.com",
                "Secret123!",
                "+1 (555) 999-1234",
                VehicleType.CAR,
                1L,
                "100 Main St",
                "LP-9999"
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("LEARNER"));
    }

    @Test
    void preventsDoubleBookingOfInstructor() throws Exception {
        String token = loginAndGetToken("admin@driveease.com", "Password123!");
        LocalDate futureDate = LocalDate.now().plusDays(15);

        LessonRequest first = new LessonRequest(
                1L, 1L, 1L,
                futureDate, LocalTime.of(10, 0), LocalTime.of(12, 0),
                4, "Highway Merging Practice", "Campus", LessonStatus.SCHEDULED, null, null
        );
        mockMvc.perform(post("/api/lessons")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(first)))
                .andExpect(status().isCreated());

        // Overlapping slot for same instructor (1) with a different learner (6)
        LessonRequest overlapping = new LessonRequest(
                6L, 1L, 1L,
                futureDate, LocalTime.of(11, 0), LocalTime.of(13, 0),
                3, "City Turns", "Downtown", LessonStatus.SCHEDULED, null, null
        );
        mockMvc.perform(post("/api/lessons")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overlapping)))
                .andExpect(status().isConflict());
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }
}
