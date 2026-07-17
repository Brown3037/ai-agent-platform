package com.aiagent.agent.tools;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
public class ToolRegistry {

    private final Map<String, Tool> tools = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper;

    public ToolRegistry(CalculatorTool calculator, DateTimeTool dateTime,
                        WeatherTool weather, WebSearchTool webSearch) {
        register(calculator);
        register(dateTime);
        register(weather);
        register(webSearch);
    }

    public void register(Tool tool) {
        tools.put(tool.getName(), tool);
    }

    public Tool getTool(String name) {
        return tools.get(name);
    }

    public List<String> getAvailableTools() {
        return new ArrayList<>(tools.keySet());
    }

    public ArrayNode getToolDefinitions(List<String> enabledTools) {
        ArrayNode definitions = objectMapper.createArrayNode();

        for (String toolName : enabledTools) {
            Tool tool = tools.get(toolName);
            if (tool != null) {
                ObjectNode def = objectMapper.createObjectNode();
                def.put("type", "function");

                ObjectNode function = objectMapper.createObjectNode();
                function.put("name", tool.getName());
                function.put("description", tool.getDescription());

                try {
                    function.set("parameters",
                            objectMapper.readTree(tool.getParametersSchema()));
                } catch (Exception e) {
                    function.put("parameters", tool.getParametersSchema());
                }

                def.set("function", function);
                definitions.add(def);
            }
        }

        return definitions;
    }
}
