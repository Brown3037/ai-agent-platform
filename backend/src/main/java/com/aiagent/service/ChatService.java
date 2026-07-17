package com.aiagent.service;

import com.aiagent.agent.AgentCore;
import com.aiagent.dto.response.ConversationResponse;
import com.aiagent.dto.response.MessageResponse;
import com.aiagent.model.*;
import com.aiagent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final AgentRepository agentRepository;
    private final UserRepository userRepository;
    private final AgentCore agentCore;

    private final ExecutorService executor = Executors.newCachedThreadPool();

    public List<ConversationResponse> listConversations(Long agentId, Long userId) {
        return conversationRepository.findByAgentIdOrderByUpdatedAtDesc(agentId).stream()
                .filter(c -> c.getUser().getId().equals(userId))
                .map(ConversationResponse::fromEntity)
                .toList();
    }

    public ConversationResponse createConversation(Long agentId, String title, Long userId) {
        Agent agent = agentRepository.findById(agentId)
                .orElseThrow(() -> new RuntimeException("Agent不存在"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        Conversation conv = Conversation.builder()
                .user(user)
                .agent(agent)
                .title(title != null ? title : "新对话")
                .build();

        conv = conversationRepository.save(conv);
        return ConversationResponse.fromEntity(conv);
    }

    public List<MessageResponse> getMessages(Long conversationId, Long userId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("对话不存在"));
        if (!conv.getUser().getId().equals(userId)) {
            throw new RuntimeException("无权访问此对话");
        }
        return messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId)
                .stream()
                .map(MessageResponse::fromEntity)
                .toList();
    }

    public SseEmitter chat(Long conversationId, String userMessage, Long userId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("对话不存在"));
        if (!conv.getUser().getId().equals(userId)) {
            throw new RuntimeException("无权访问此对话");
        }

        // Save user message
        Message userMsg = Message.builder()
                .conversation(conv)
                .role(Message.Role.USER)
                .content(userMessage)
                .build();
        messageRepository.save(userMsg);

        // Update conversation title based on first message
        if (conv.getMessages().size() <= 1) {
            String title = userMessage.length() > 50
                    ? userMessage.substring(0, 50) + "..."
                    : userMessage;
            conv.setTitle(title);
            conversationRepository.save(conv);
        }

        // Get conversation history
        List<Message> history = messageRepository
                .findByConversationIdOrderByCreatedAtAsc(conversationId);

        SseEmitter emitter = new SseEmitter(300000L); // 5 min timeout

        executor.execute(() -> {
            try {
                agentCore.chat(conv.getAgent(), history, emitter);
            } catch (Exception e) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("error")
                            .data("{\"type\":\"error\",\"content\":\"" + e.getMessage() + "\"}"));
                    emitter.complete();
                } catch (Exception ex) {
                    emitter.completeWithError(ex);
                }
            }
        });

        return emitter;
    }

    public void deleteConversation(Long conversationId, Long userId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("对话不存在"));
        if (!conv.getUser().getId().equals(userId)) {
            throw new RuntimeException("无权删除此对话");
        }
        conversationRepository.delete(conv);
    }
}
