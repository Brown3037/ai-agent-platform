package com.aiagent.dto.response;

import com.aiagent.model.Agent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgentResponse {
    private Long id;
    private String name;
    private String description;
    private String systemPrompt;
    private String model;
    private Double temperature;
    private Integer maxTokens;
    private List<String> tools;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static AgentResponse fromEntity(Agent agent) {
        List<String> tools = null;
        if (agent.getToolsConfig() != null && !agent.getToolsConfig().isBlank()) {
            try {
                tools = new com.fasterxml.jackson.databind.ObjectMapper()
                        .readValue(agent.getToolsConfig(), List.class);
            } catch (Exception ignored) {
            }
        }

        return AgentResponse.builder()
                .id(agent.getId())
                .name(agent.getName())
                .description(agent.getDescription())
                .systemPrompt(agent.getSystemPrompt())
                .model(agent.getModel())
                .temperature(agent.getTemperature())
                .maxTokens(agent.getMaxTokens())
                .tools(tools)
                .enabled(agent.getEnabled())
                .createdAt(agent.getCreatedAt())
                .updatedAt(agent.getUpdatedAt())
                .build();
    }
}
