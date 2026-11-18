package com.helpdesk.kafka;

import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketHistory;
import com.helpdesk.event.TicketStatusChangedEvent;
import com.helpdesk.repository.TicketHistoryRepository;
import com.helpdesk.repository.TicketRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class TicketEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(TicketEventConsumer.class);

    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository ticketHistoryRepository;

    public TicketEventConsumer(
            TicketRepository ticketRepository,
            TicketHistoryRepository ticketHistoryRepository
    ) {
        this.ticketRepository = ticketRepository;
        this.ticketHistoryRepository = ticketHistoryRepository;
    }

    @KafkaListener(
            topics = "${app.kafka.topic.ticket-status-changed}",
            groupId = "${spring.kafka.consumer.group-id}"
    )
    @Transactional
    public void handleTicketStatusChanged(TicketStatusChangedEvent event) {
        log.info("Consumed status change event from Kafka: {}", event);

        Ticket ticket = ticketRepository.findById(event.ticketId()).orElse(null);
        if (ticket == null) {
            log.warn("Received status change event for non-existent ticketId={}", event.ticketId());
            return;
        }

        TicketHistory history = new TicketHistory();
        history.setTicket(ticket);
        history.setOldStatus(event.oldStatus());
        history.setNewStatus(event.newStatus());
        history.setChangedBy(event.changedBy());
        history.setChangedAt(event.changedAt());

        ticketHistoryRepository.save(history);
        log.info("Saved audit history entry for ticketId={}", event.ticketId());
    }
}
