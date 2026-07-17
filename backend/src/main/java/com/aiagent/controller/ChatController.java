package com.aiagent.controller;

import com.aiagent.dto.request.ChatRequest;
import com.aiagent.dto.response.ApiResponse;
import com.aiagent.dto.response.ConversationResponse;
import com.aiagent.dto.response.MessageResponse;
import com.aiagent.model.User;
import com.aiagent.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/agents/{agentId}/conversations")
    public ResponseEntity<ApiResponse<List<ConversationResponse>>> listConversations(
            @PathVariable Long agentId,
            @AuthenticationPrincipal User user) {
        List<ConversationResponse> conversations =
                chatService.listConversations(agentId, user.getId());
        return ResponseEntity.ok(ApiResponse.success(conversations));
    }

    @PostMapping("/agents/{agentId}/conversations")
    public ResponseEntity<ApiResponse<ConversationResponse>> createConversation(
            @PathVariable Long agentId,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal User user) {
        String title = body != null ? body.getOrDefault("title", null) : null;
        ConversationResponse conv = chatService.createConversation(agentId, title, user.getId());
        return ResponseEntity.ok(ApiResponse.success("创建成功", conv));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<ApiResponse<List<MessageResponse>>> getMessages(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal User user) {
        List<MessageResponse> messages = chatService.getMessages(conversationId, user.getId());
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @PostMapping(value = "/conversations/{conversationId}/chat",
            produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter chat(
            @PathVariable Long conversationId,
            @Valid @RequestBody ChatRequest request,
            @AuthenticationPrincipal User user) {
        return chatService.chat(conversationId, request.getMessage(), user.getId());
    }

    @DeleteMapping("/conversations/{conversationId}")
    public ResponseEntity<ApiResponse<Void>> deleteConversation(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal User user) {
        chatService.deleteConversation(conversationId, user.getId());
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }
}
