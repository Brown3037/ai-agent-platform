package com.aiagent.dto.response;

import com.aiagent.model.Conversation;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationResponse {
    private Long id;
    private Long agentId;
    private String agentName;
    private String title;
    private int messageCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ConversationResponse fromEntity(Conversation conv) {
        return ConversationResponse.builder()
                .id(conv.getId())
                .agentId(conv.getAgent().getId())
                .agentName(conv.getAgent().getName())
                .title(conv.getTitle())
                .messageCount(conv.getMessages() != null ? conv.getMessages().size() : 0)
                .createdAt(conv.getCreatedAt())
                .updatedAt(conv.getUpdatedAt())
                .build();
    }
}
