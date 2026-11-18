package com.helpdesk.service;

import com.helpdesk.dto.*;
import com.helpdesk.entity.Comment;
import com.helpdesk.entity.Ticket;
import com.helpdesk.enums.TicketPriority;
import com.helpdesk.enums.TicketStatus;
import com.helpdesk.event.TicketStatusChangedEvent;
import com.helpdesk.exception.InvalidTicketOperationException;
import com.helpdesk.exception.ResourceNotFoundException;
import com.helpdesk.kafka.TicketEventPublisher;
import com.helpdesk.repository.CommentRepository;
import com.helpdesk.repository.TicketHistoryRepository;
import com.helpdesk.repository.TicketRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final CommentRepository commentRepository;
    private final TicketHistoryRepository ticketHistoryRepository;
    private final TicketEventPublisher ticketEventPublisher;

    public TicketService(
            TicketRepository ticketRepository,
            CommentRepository commentRepository,
            TicketHistoryRepository ticketHistoryRepository,
            TicketEventPublisher ticketEventPublisher
    ) {
        this.ticketRepository = ticketRepository;
        this.commentRepository = commentRepository;
        this.ticketHistoryRepository = ticketHistoryRepository;
        this.ticketEventPublisher = ticketEventPublisher;
    }

    @Transactional
    public TicketSummaryResponse createTicket(CreateTicketRequest request) {
        Ticket ticket = new Ticket();
        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setPriority(request.priority());
        ticket.setStatus(TicketStatus.OPEN);

        Ticket saved = ticketRepository.save(ticket);
        return TicketSummaryResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public Page<TicketSummaryResponse> getTickets(
            TicketStatus status,
            TicketPriority priority,
            Pageable pageable
    ) {
        return ticketRepository.findByFilters(status, priority, pageable)
                .map(TicketSummaryResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public TicketDetailResponse getTicketDetails(Long id) {
        Ticket ticket = findTicketOrThrow(id);

        List<CommentResponse> comments = commentRepository.findByTicketIdOrderByCreatedAtAsc(id)
                .stream()
                .map(CommentResponse::fromEntity)
                .toList();

        List<TicketHistoryResponse> history = ticketHistoryRepository.findByTicketIdOrderByChangedAtAsc(id)
                .stream()
                .map(TicketHistoryResponse::fromEntity)
                .toList();

        return TicketDetailResponse.fromEntity(ticket, comments, history);
    }

    @Transactional
    public TicketSummaryResponse assignTicket(Long id, AssignTicketRequest request) {
        Ticket ticket = findTicketOrThrow(id);
        ticket.setAssignee(request.assignee().trim());
        Ticket saved = ticketRepository.save(ticket);
        return TicketSummaryResponse.fromEntity(saved);
    }

    @Transactional
    public TicketSummaryResponse updateStatus(Long id, UpdateStatusRequest request) {
        Ticket ticket = findTicketOrThrow(id);
        TicketStatus currentStatus = ticket.getStatus();
        TicketStatus targetStatus = request.status();

        if (!currentStatus.canTransitionTo(targetStatus)) {
            throw new InvalidTicketOperationException(
                    "Invalid status transition from " + currentStatus + " to " + targetStatus
            );
        }

        if (targetStatus == TicketStatus.IN_PROGRESS &&
                (ticket.getAssignee() == null || ticket.getAssignee().isBlank())) {
            throw new InvalidTicketOperationException(
                    "Ticket must have an assignee before transitioning to IN_PROGRESS"
            );
        }

        ticket.setStatus(targetStatus);
        Ticket saved = ticketRepository.save(ticket);

        String actor = (request.changedBy() != null && !request.changedBy().isBlank())
                ? request.changedBy().trim()
                : (saved.getAssignee() != null ? saved.getAssignee() : "System");

        ticketEventPublisher.publishStatusChanged(new TicketStatusChangedEvent(
                saved.getId(),
                currentStatus,
                targetStatus,
                actor,
                Instant.now()
        ));

        return TicketSummaryResponse.fromEntity(saved);
    }

    @Transactional
    public CommentResponse addComment(Long id, AddCommentRequest request) {
        Ticket ticket = findTicketOrThrow(id);

        if (ticket.getStatus() == TicketStatus.CLOSED) {
            throw new InvalidTicketOperationException(
                    "Cannot add comments to a CLOSED ticket"
            );
        }

        Comment comment = new Comment();
        comment.setTicket(ticket);
        comment.setAuthor(request.author().trim());
        comment.setText(request.text().trim());

        Comment saved = commentRepository.save(comment);
        return CommentResponse.fromEntity(saved);
    }

    private Ticket findTicketOrThrow(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
    }
}
