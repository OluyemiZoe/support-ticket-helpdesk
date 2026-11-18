package com.helpdesk.dto;

import com.helpdesk.entity.Ticket;
import com.helpdesk.enums.TicketPriority;
import com.helpdesk.enums.TicketStatus;
import java.time.Instant;
import java.util.Set;

public record TicketSummaryResponse(
        Long id,
        String title,
        String description,
        TicketPriority priority,
        TicketStatus status,
        String assignee,
        Set<TicketStatus> allowedNextStatuses,
        Instant createdAt,
        Instant updatedAt
) {
    public static TicketSummaryResponse fromEntity(Ticket ticket) {
        return new TicketSummaryResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getAssignee(),
                ticket.getStatus().getAllowedNextStatuses(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt()
        );
    }
}
