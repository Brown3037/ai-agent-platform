package com.aiagent.dto.response;

import com.aiagent.model.Message;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private Long id;
    private String role;
    private String content;
    private Object toolCalls;
    private String toolName;
    private LocalDateTime createdAt;

    public static MessageResponse fromEntity(Message msg) {
        Object toolCalls = null;
        if (msg.getToolCalls() != null && !msg.getToolCalls().isBlank()) {
            try {
                toolCalls = new com.fasterxml.jackson.databind.ObjectMapper()
                        .readTree(msg.getToolCalls());
            } catch (Exception ignored) {
            }
        }

        return MessageResponse.builder()
                .id(msg.getId())
                .role(msg.getRole().name().toLowerCase())
                .content(msg.getContent())
                .toolCalls(toolCalls)
                .toolName(msg.getToolName())
                .createdAt(msg.getCreatedAt())
                .build();
    }
}
