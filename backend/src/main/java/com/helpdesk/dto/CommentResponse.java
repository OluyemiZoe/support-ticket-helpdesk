package com.helpdesk.dto;

import com.helpdesk.entity.Comment;
import java.time.Instant;

public record CommentResponse(
        Long id,
        String author,
        String text,
        Instant createdAt
) {
    public static CommentResponse fromEntity(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getAuthor(),
                comment.getText(),
                comment.getCreatedAt()
        );
    }
}
