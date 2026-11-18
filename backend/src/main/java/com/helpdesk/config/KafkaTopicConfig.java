package com.helpdesk.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaTopicConfig {

    @Value("${app.kafka.topic.ticket-status-changed}")
    private String ticketStatusChangedTopic;

    @Bean
    public NewTopic ticketStatusChangedTopic() {
        return TopicBuilder.name(ticketStatusChangedTopic)
                .partitions(3)
                .replicas(1)
                .build();
    }
}
