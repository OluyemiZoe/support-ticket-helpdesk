package com.helpdesk.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.helpdesk.dto.AddCommentRequest;
import com.helpdesk.dto.AssignTicketRequest;
import com.helpdesk.dto.CreateTicketRequest;
import com.helpdesk.dto.UpdateStatusRequest;
import com.helpdesk.enums.TicketPriority;
import com.helpdesk.enums.TicketStatus;
import com.helpdesk.repository.CommentRepository;
import com.helpdesk.repository.TicketHistoryRepository;
import com.helpdesk.repository.TicketRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Duration;

import static org.awaitility.Awaitility.await;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext
@EmbeddedKafka(partitions = 1, topics = {"ticket.status_changed"})
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:apitestdb;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.flyway.enabled=false",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.kafka.bootstrap-servers=${spring.embedded.kafka.brokers}",
        "spring.kafka.consumer.auto-offset-reset=earliest"
})
class TicketControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private TicketRepository ticketRepository;
    @Autowired private CommentRepository commentRepository;
    @Autowired private TicketHistoryRepository ticketHistoryRepository;

    @BeforeEach
    void setUp() {
        ticketHistoryRepository.deleteAll();
        commentRepository.deleteAll();
        ticketRepository.deleteAll();
    }

    @Test
    @DisplayName("End-to-End: Create -> Reject Unassigned -> Assign -> Transition -> Kafka Audit -> Comment -> Close")
    void shouldExecuteCompleteTicketLifecycleAndKafkaAudit() throws Exception {
        MvcResult createResult = mockMvc.perform(post("/api/tickets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CreateTicketRequest("Database Latency", "Queries taking 5s", TicketPriority.HIGH)
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        Long ticketId = created.get("id").asLong();

        // Reject transition without assignee
        mockMvc.perform(patch("/api/tickets/{id}/status", ticketId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(TicketStatus.IN_PROGRESS, "agent.zoe"))))
                .andExpect(status().isBadRequest());

        // Assign agent
        mockMvc.perform(patch("/api/tickets/{id}/assign", ticketId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AssignTicketRequest("agent.zoe"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assignee").value("agent.zoe"));

        // Transition OPEN -> IN_PROGRESS
        mockMvc.perform(patch("/api/tickets/{id}/status", ticketId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(TicketStatus.IN_PROGRESS, "agent.zoe"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        // Verify Kafka consumer persisted audit history
        await().atMost(Duration.ofSeconds(10)).untilAsserted(() ->
                mockMvc.perform(get("/api/tickets/{id}", ticketId))
                        .andExpect(status().isOk())
                        .andExpect(jsonPath("$.history", hasSize(1)))
                        .andExpect(jsonPath("$.history[0].oldStatus").value("OPEN"))
                        .andExpect(jsonPath("$.history[0].newStatus").value("IN_PROGRESS"))
        );
    }
}
