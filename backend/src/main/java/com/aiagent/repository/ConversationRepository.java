package com.aiagent.repository;

import com.aiagent.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    List<Conversation> findByAgentIdOrderByUpdatedAtDesc(Long agentId);
    List<Conversation> findByUserIdOrderByUpdatedAtDesc(Long userId);
}
