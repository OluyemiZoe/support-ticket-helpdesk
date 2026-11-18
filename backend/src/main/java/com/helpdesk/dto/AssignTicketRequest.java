package com.helpdesk.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AssignTicketRequest(
        @NotBlank(message = "Assignee is required")
        @Size(max = 100, message = "Assignee must not exceed 100 characters")
        String assignee
) {}
