package com.helpdesk.dto;

import com.helpdesk.enums.TicketStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(
        @NotNull(message = "Target status is required")
        TicketStatus status,
        String changedBy
) {}
