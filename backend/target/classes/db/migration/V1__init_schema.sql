CREATE TABLE tickets (
                         id BIGSERIAL PRIMARY KEY,
                         title VARCHAR(255) NOT NULL,
                         description TEXT NOT NULL,
                         priority VARCHAR(20) NOT NULL,
                         status VARCHAR(20) NOT NULL,
                         assignee VARCHAR(100),
                         created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                         updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comments (
                          id BIGSERIAL PRIMARY KEY,
                          ticket_id BIGINT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
                          author VARCHAR(100) NOT NULL,
                          text TEXT NOT NULL,
                          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ticket_history (
                                id BIGSERIAL PRIMARY KEY,
                                ticket_id BIGINT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
                                old_status VARCHAR(20) NOT NULL,
                                new_status VARCHAR(20) NOT NULL,
                                changed_by VARCHAR(100) NOT NULL,
                                changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_comments_ticket_id ON comments(ticket_id);
CREATE INDEX idx_ticket_history_ticket_id ON ticket_history(ticket_id);
