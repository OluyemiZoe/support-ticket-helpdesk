package com.helpdesk.controller;

import com.helpdesk.dto.*;
import com.helpdesk.enums.TicketPriority;
import com.helpdesk.enums.TicketStatus;
import com.helpdesk.service.TicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
@Tag(name = "Tickets", description = "Support Ticket Helpdesk Operations")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping
    @Operation(summary = "Create a new support ticket")
    public ResponseEntity<TicketSummaryResponse> createTicket(
            @Valid @RequestBody CreateTicketRequest request
    ) {
        TicketSummaryResponse created = ticketService.createTicket(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    @Operation(summary = "List tickets with optional status and priority filters")
    public ResponseEntity<Page<TicketSummaryResponse>> getTickets(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ticketService.getTickets(status, priority, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get ticket details including comments and status audit history")
    public ResponseEntity<TicketDetailResponse> getTicketDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketDetails(id));
    }

    @PatchMapping("/{id}/assign")
    @Operation(summary = "Assign a support agent to a ticket")
    public ResponseEntity<TicketSummaryResponse> assignTicket(
            @PathVariable Long id,
            @Valid @RequestBody AssignTicketRequest request
    ) {
        return ResponseEntity.ok(ticketService.assignTicket(id, request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update ticket status and publish audit event to Kafka")
    public ResponseEntity<TicketSummaryResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request
    ) {
        return ResponseEntity.ok(ticketService.updateStatus(id, request));
    }

    @PostMapping("/{id}/comments")
    @Operation(summary = "Add a comment to an open or active ticket")
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long id,
            @Valid @RequestBody AddCommentRequest request
    ) {
        CommentResponse comment = ticketService.addComment(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(comment);
    }
}
