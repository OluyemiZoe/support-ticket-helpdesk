package com.helpdesk.dto;

import com.helpdesk.entity.Ticket;
import com.helpdesk.enums.TicketPriority;
import com.helpdesk.enums.TicketStatus;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public record TicketDetailResponse(
        Long id,
        String title,
        String description,
        TicketPriority priority,
        TicketStatus status,
        String assignee,
        Set<TicketStatus> allowedNextStatuses,
        Instant createdAt,
        Instant updatedAt,
        List<CommentResponse> comments,
        List<TicketHistoryResponse> history
) {
    public static TicketDetailResponse fromEntity(
            Ticket ticket,
            List<CommentResponse> comments,
            List<TicketHistoryResponse> history
    ) {
        return new TicketDetailResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getAssignee(),
                ticket.getStatus().getAllowedNextStatuses(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                comments,
                history
        );
    }
}
