package com.helpdesk.dto;

import com.helpdesk.entity.TicketHistory;
import com.helpdesk.enums.TicketStatus;
import java.time.Instant;

public record TicketHistoryResponse(
        Long id,
        TicketStatus oldStatus,
        TicketStatus newStatus,
        String changedBy,
        Instant changedAt
) {
    public static TicketHistoryResponse fromEntity(TicketHistory history) {
        return new TicketHistoryResponse(
                history.getId(),
                history.getOldStatus(),
                history.getNewStatus(),
                history.getChangedBy(),
                history.getChangedAt()
        );
    }
}
