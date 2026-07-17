package com.aiagent.agent.tools;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ToolResult {
    private boolean success;
    private String content;
}
