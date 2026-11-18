package com.helpdesk.kafka;

import com.helpdesk.event.TicketStatusChangedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class TicketEventProducer implements TicketEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(TicketEventProducer.class);

    private final KafkaTemplate<String, TicketStatusChangedEvent> kafkaTemplate;
    private final String topicName;

    public TicketEventProducer(
            KafkaTemplate<String, TicketStatusChangedEvent> kafkaTemplate,
            @Value("${app.kafka.topic.ticket-status-changed}") String topicName
    ) {
        this.kafkaTemplate = kafkaTemplate;
        this.topicName = topicName;
    }

    @Override
    public void publishStatusChanged(TicketStatusChangedEvent event) {
        String key = String.valueOf(event.ticketId());
        log.info("Publishing status change event to topic '{}' with key '{}': {}", topicName, key, event);
        kafkaTemplate.send(topicName, key, event);
    }
}
