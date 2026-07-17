package com.aiagent.agent;

import com.aiagent.agent.tools.Tool;
import com.aiagent.agent.tools.ToolResult;
import com.aiagent.model.Agent;
import com.aiagent.model.Conversation;
import com.aiagent.model.Message;
import com.aiagent.repository.MessageRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class AgentCore {

    private final WebClient openAiWebClient;
    private final ToolRegistry toolRegistry;
    private final MessageRepository messageRepository;
    private final ObjectMapper objectMapper;

    private static final int MAX_ITERATIONS = 10;

    /**
     * Main agent chat loop using the ReAct (Reasoning + Acting) pattern.
     * Streams responses via SSE to the frontend.
     */
    public void chat(Agent agent, List<Message> history, SseEmitter emitter) {
        try {
            // Build messages array for OpenAI API
            ArrayNode messages = buildMessages(agent, history);

            String model = agent.getModel();
            List<String> enabledTools = parseTools(agent.getToolsConfig());

            for (int iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
                // Build request body
                ObjectNode requestBody = buildRequestBody(model, messages, enabledTools, agent);

                // Call OpenAI API
                String response = openAiWebClient.post()
                        .uri("/chat/completions")
                        .bodyValue(requestBody)
                        .retrieve()
                        .bodyToMono(String.class)
                        .block();

                if (response == null) {
                    sendError(emitter, "AI服务响应为空");
                    return;
                }

                JsonNode responseJson = objectMapper.readTree(response);
                JsonNode choice = responseJson.get("choices").get(0);
                JsonNode message = choice.get("message");

                // Check if the model wants to call a function (tool)
                if (message.has("tool_calls") && !message.get("tool_calls").isEmpty()) {
                    JsonNode toolCalls = message.get("tool_calls");

                    // Send tool call event to frontend
                    sendEvent(emitter, "tool_call",
                            objectMapper.writeValueAsString(toolCalls));

                    // Add assistant message with tool calls to history
                    messages.add(message);

                    // Execute each tool call
                    for (JsonNode toolCall : toolCalls) {
                        String toolCallId = toolCall.get("id").asText();
                        String functionName = toolCall.get("function").get("name").asText();
                        String arguments = toolCall.get("function").get("arguments").asText();

                        log.info("Executing tool: {} with args: {}", functionName, arguments);

                        // Execute the tool
                        ToolResult result = executeTool(functionName, arguments);

                        // Send tool result to frontend
                        sendEvent(emitter, "tool_result",
                                objectMapper.writeValueAsString(Map.of(
                                        "name", functionName,
                                        "result", result.getContent()
                                )));

                        // Add tool result message
                        ObjectNode toolMessage = objectMapper.createObjectNode();
                        toolMessage.put("role", "tool");
                        toolMessage.put("tool_call_id", toolCallId);
                        toolMessage.put("content", result.getContent());
                        messages.add(toolMessage);

                        // Save tool message to DB
                        saveToolMessage(history.get(0).getConversation(),
                                functionName, arguments, result.getContent());
                    }

                    // Continue the loop - model may call more tools or give final response
                    continue;
                }

                // Model gave a text response - this is the final answer
                String content = message.get("content").asText();

                // Stream the content token by token (simplified - sending as one chunk)
                sendEvent(emitter, "token", content);

                // Save assistant message to DB
                saveAssistantMessage(history.get(0).getConversation(), content, null);

                // Send done event
                sendEvent(emitter, "done", "{}");
                emitter.complete();
                return;
            }

            // Max iterations reached - force response
            sendEvent(emitter, "token", "已达到最大工具调用次数，请重新提问。");
            sendEvent(emitter, "done", "{}");
            emitter.complete();

        } catch (Exception e) {
            log.error("Agent chat error", e);
            sendError(emitter, "AI服务出错: " + e.getMessage());
        }
    }

    private ArrayNode buildMessages(Agent agent, List<Message> history) throws JsonProcessingException {
        ArrayNode messages = objectMapper.createArrayNode();

        // Add system prompt
        ObjectNode systemMsg = objectMapper.createObjectNode();
        systemMsg.put("role", "system");
        systemMsg.put("content", agent.getSystemPrompt() != null
                ? agent.getSystemPrompt()
                : "你是一个有用的AI助手，可以使用提供的工具来帮助用户解决问题。请用中文回答。");
        messages.add(systemMsg);

        // Add conversation history
        for (Message msg : history) {
            ObjectNode msgNode = objectMapper.createObjectNode();
            msgNode.put("role", msg.getRole().name().toLowerCase());
            msgNode.put("content", msg.getContent() != null ? msg.getContent() : "");

            // Add tool calls if present
            if (msg.getToolCalls() != null && !msg.getToolCalls().isBlank()) {
                JsonNode toolCalls = objectMapper.readTree(msg.getToolCalls());
                msgNode.set("tool_calls", toolCalls);
            }

            if (msg.getToolName() != null) {
                msgNode.put("name", msg.getToolName());
            }

            messages.add(msgNode);
        }

        return messages;
    }

    private ObjectNode buildRequestBody(String model, ArrayNode messages,
                                         List<String> enabledTools, Agent agent) {
        ObjectNode body = objectMapper.createObjectNode();
        body.put("model", model);
        body.set("messages", messages);
        body.put("temperature", agent.getTemperature());
        body.put("max_tokens", agent.getMaxTokens());
        body.put("stream", false);

        // Add tools if configured
        if (enabledTools != null && !enabledTools.isEmpty()) {
            ArrayNode tools = toolRegistry.getToolDefinitions(enabledTools);
            if (tools != null && !tools.isEmpty()) {
                body.set("tools", tools);
                body.put("tool_choice", "auto");
            }
        }

        return body;
    }

    private ToolResult executeTool(String name, String arguments) {
        Tool tool = toolRegistry.getTool(name);
        if (tool == null) {
            return new ToolResult(false, "未知工具: " + name);
        }
        try {
            return tool.execute(arguments);
        } catch (Exception e) {
            log.error("Tool execution error: {}", name, e);
            return new ToolResult(false, "工具执行失败: " + e.getMessage());
        }
    }

    private void saveAssistantMessage(Conversation conv, String content, String toolCalls) {
        Message msg = Message.builder()
                .conversation(conv)
                .role(Message.Role.ASSISTANT)
                .content(content)
                .toolCalls(toolCalls)
                .build();
        messageRepository.save(msg);
    }

    private void saveToolMessage(Conversation conv, String toolName,
                                  String arguments, String result) {
        Message msg = Message.builder()
                .conversation(conv)
                .role(Message.Role.TOOL)
                .content(result)
                .toolName(toolName)
                .build();
        messageRepository.save(msg);
    }

    @SuppressWarnings("unchecked")
    private List<String> parseTools(String toolsConfig) {
        if (toolsConfig == null || toolsConfig.isBlank()) return List.of();
        try {
            return objectMapper.readValue(toolsConfig, List.class);
        } catch (Exception e) {
            log.warn("Failed to parse tools config: {}", toolsConfig);
            return List.of();
        }
    }

    private void sendEvent(SseEmitter emitter, String type, String data) {
        try {
            emitter.send(SseEmitter.event()
                    .name(type)
                    .data(data));
        } catch (Exception e) {
            log.error("Failed to send SSE event", e);
        }
    }

    private void sendError(SseEmitter emitter, String error) {
        try {
            emitter.send(SseEmitter.event()
                    .name("error")
                    .data("{\"type\":\"error\",\"content\":\"" + error + "\"}"));
            emitter.complete();
        } catch (Exception e) {
            emitter.completeWithError(e);
        }
    }
}
