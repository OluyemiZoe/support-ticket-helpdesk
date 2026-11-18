package com.helpdesk.kafka;

import com.helpdesk.event.TicketStatusChangedEvent;

public interface TicketEventPublisher {
    void publishStatusChanged(TicketStatusChangedEvent event);
}
