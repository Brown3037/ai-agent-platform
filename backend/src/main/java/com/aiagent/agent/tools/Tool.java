package com.aiagent.agent.tools;

public interface Tool {
    String getName();
    String getDescription();
    String getParametersSchema();
    ToolResult execute(String arguments);
}
