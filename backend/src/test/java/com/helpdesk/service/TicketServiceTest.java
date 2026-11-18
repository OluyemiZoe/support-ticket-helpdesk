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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock private TicketRepository ticketRepository;
    @Mock private CommentRepository commentRepository;
    @Mock private TicketHistoryRepository ticketHistoryRepository;
    @Mock private TicketEventPublisher ticketEventPublisher;

    @InjectMocks private TicketService ticketService;

    private Ticket sampleTicket;

    @BeforeEach
    void setUp() {
        sampleTicket = new Ticket();
        sampleTicket.setId(1L);
        sampleTicket.setTitle("Printer Offline");
        sampleTicket.setDescription("Floor 2 printer not responding");
        sampleTicket.setPriority(TicketPriority.MEDIUM);
        sampleTicket.setStatus(TicketStatus.OPEN);
    }

    @Test
    @DisplayName("Should create ticket with default OPEN status")
    void shouldCreateTicketWithOpenStatus() {
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> {
            Ticket t = inv.getArgument(0);
            t.setId(10L);
            return t;
        });

        TicketSummaryResponse res = ticketService.createTicket(
                new CreateTicketRequest("Network Issue", "Slow Wi-Fi", TicketPriority.HIGH)
        );
        assertEquals(10L, res.id());
        assertEquals(TicketStatus.OPEN, res.status());
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when ticket ID does not exist")
    void shouldThrowNotFoundForMissingTicket() {
        when(ticketRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> ticketService.getTicketDetails(99L));
    }

    @Test
    @DisplayName("Should reject moving to IN_PROGRESS if ticket has no assignee")
    void shouldRejectInProgressWithoutAssignee() {
        sampleTicket.setAssignee(null);
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(sampleTicket));

        assertThrows(InvalidTicketOperationException.class,
                () -> ticketService.updateStatus(1L, new UpdateStatusRequest(TicketStatus.IN_PROGRESS, "agent.zoe")));
        verify(ticketEventPublisher, never()).publishStatusChanged(any());
    }

    @Test
    @DisplayName("Should transition OPEN to IN_PROGRESS when assigned and publish Kafka event")
    void shouldTransitionOpenToInProgressAndPublishEvent() {
        sampleTicket.setAssignee("agent.zoe");
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(sampleTicket));
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> inv.getArgument(0));

        TicketSummaryResponse res = ticketService.updateStatus(1L, new UpdateStatusRequest(TicketStatus.IN_PROGRESS, null));
        assertEquals(TicketStatus.IN_PROGRESS, res.status());

        ArgumentCaptor<TicketStatusChangedEvent> captor = ArgumentCaptor.forClass(TicketStatusChangedEvent.class);
        verify(ticketEventPublisher).publishStatusChanged(captor.capture());
        assertEquals(TicketStatus.OPEN, captor.getValue().oldStatus());
        assertEquals(TicketStatus.IN_PROGRESS, captor.getValue().newStatus());
    }

    @Test
    @DisplayName("Should reject adding comment when ticket is CLOSED")
    void shouldRejectCommentOnClosedTicket() {
        sampleTicket.setStatus(TicketStatus.CLOSED);
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(sampleTicket));

        assertThrows(InvalidTicketOperationException.class,
                () -> ticketService.addComment(1L, new AddCommentRequest("Alice", "Any update?")));
        verify(commentRepository, never()).save(any());
    }
}
