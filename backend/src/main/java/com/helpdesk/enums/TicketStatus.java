package com.helpdesk.enums;

import java.util.Set;

public enum TicketStatus {
    OPEN,
    IN_PROGRESS,
    RESOLVED,
    CLOSED;

    public Set<TicketStatus> getAllowedNextStatuses() {
        return switch (this) {
            case OPEN -> Set.of(IN_PROGRESS);
            case IN_PROGRESS -> Set.of(RESOLVED);
            case RESOLVED -> Set.of(CLOSED, IN_PROGRESS);
            case CLOSED -> Set.of();
        };
    }

    public boolean canTransitionTo(TicketStatus targetStatus) {
        if (targetStatus == null) {
            return false;
        }
        return getAllowedNextStatuses().contains(targetStatus);
    }
}
