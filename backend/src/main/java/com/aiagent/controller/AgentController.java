package com.aiagent.controller;

import com.aiagent.dto.request.AgentRequest;
import com.aiagent.dto.response.AgentResponse;
import com.aiagent.dto.response.ApiResponse;
import com.aiagent.model.User;
import com.aiagent.service.AgentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agents")
@RequiredArgsConstructor
public class AgentController {

    private final AgentService agentService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AgentResponse>>> listAgents(
            @AuthenticationPrincipal User user) {
        List<AgentResponse> agents = agentService.listAgents(user.getId());
        return ResponseEntity.ok(ApiResponse.success(agents));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AgentResponse>> getAgent(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        AgentResponse agent = agentService.getAgent(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(agent));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AgentResponse>> createAgent(
            @Valid @RequestBody AgentRequest request,
            @AuthenticationPrincipal User user) {
        AgentResponse agent = agentService.createAgent(request, user.getId());
        return ResponseEntity.ok(ApiResponse.success("创建成功", agent));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AgentResponse>> updateAgent(
            @PathVariable Long id,
            @Valid @RequestBody AgentRequest request,
            @AuthenticationPrincipal User user) {
        AgentResponse agent = agentService.updateAgent(id, request, user.getId());
        return ResponseEntity.ok(ApiResponse.success("更新成功", agent));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAgent(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        agentService.deleteAgent(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }
}
