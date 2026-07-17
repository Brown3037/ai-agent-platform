package com.aiagent.service;

import com.aiagent.dto.request.AgentRequest;
import com.aiagent.dto.response.AgentResponse;
import com.aiagent.model.Agent;
import com.aiagent.model.User;
import com.aiagent.repository.AgentRepository;
import com.aiagent.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AgentService {

    private final AgentRepository agentRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public List<AgentResponse> listAgents(Long userId) {
        return agentRepository.findByUserId(userId).stream()
                .map(AgentResponse::fromEntity)
                .toList();
    }

    public AgentResponse getAgent(Long agentId, Long userId) {
        Agent agent = findAgentAndCheckOwner(agentId, userId);
        return AgentResponse.fromEntity(agent);
    }

    public AgentResponse createAgent(AgentRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        String toolsConfig = null;
        if (request.getTools() != null && !request.getTools().isEmpty()) {
            try {
                toolsConfig = objectMapper.writeValueAsString(request.getTools());
            } catch (Exception e) {
                throw new RuntimeException("工具配置格式错误");
            }
        }

        Agent agent = Agent.builder()
                .user(user)
                .name(request.getName())
                .description(request.getDescription())
                .systemPrompt(request.getSystemPrompt())
                .model(request.getModel() != null ? request.getModel() : "gpt-4o-mini")
                .temperature(request.getTemperature() != null ? request.getTemperature() : 0.7)
                .maxTokens(request.getMaxTokens() != null ? request.getMaxTokens() : 4096)
                .toolsConfig(toolsConfig)
                .enabled(true)
                .build();

        agent = agentRepository.save(agent);
        return AgentResponse.fromEntity(agent);
    }

    public AgentResponse updateAgent(Long agentId, AgentRequest request, Long userId) {
        Agent agent = findAgentAndCheckOwner(agentId, userId);

        if (request.getName() != null) agent.setName(request.getName());
        if (request.getDescription() != null) agent.setDescription(request.getDescription());
        if (request.getSystemPrompt() != null) agent.setSystemPrompt(request.getSystemPrompt());
        if (request.getModel() != null) agent.setModel(request.getModel());
        if (request.getTemperature() != null) agent.setTemperature(request.getTemperature());
        if (request.getMaxTokens() != null) agent.setMaxTokens(request.getMaxTokens());

        if (request.getTools() != null) {
            try {
                agent.setToolsConfig(objectMapper.writeValueAsString(request.getTools()));
            } catch (Exception e) {
                throw new RuntimeException("工具配置格式错误");
            }
        }

        agent = agentRepository.save(agent);
        return AgentResponse.fromEntity(agent);
    }

    public void deleteAgent(Long agentId, Long userId) {
        Agent agent = findAgentAndCheckOwner(agentId, userId);
        agentRepository.delete(agent);
    }

    private Agent findAgentAndCheckOwner(Long agentId, Long userId) {
        Agent agent = agentRepository.findById(agentId)
                .orElseThrow(() -> new RuntimeException("Agent不存在"));
        if (!agent.getUser().getId().equals(userId)) {
            throw new RuntimeException("无权操作此Agent");
        }
        return agent;
    }
}
