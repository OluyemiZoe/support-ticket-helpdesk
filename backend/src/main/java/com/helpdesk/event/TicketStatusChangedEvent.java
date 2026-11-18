package com.helpdesk.event;

import com.helpdesk.enums.TicketStatus;
import java.time.Instant;

public record TicketStatusChangedEvent(
        Long ticketId,
        TicketStatus oldStatus,
        TicketStatus newStatus,
        String changedBy,
        Instant changedAt
) {}
