package com.aiagent.agent.tools;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.script.ScriptEngine;
import javax.script.ScriptEngineManager;

@Slf4j
@Component
@RequiredArgsConstructor
public class CalculatorTool implements Tool {

    private final ObjectMapper objectMapper;

    @Override
    public String getName() {
        return "calculator";
    }

    @Override
    public String getDescription() {
        return "执行数学计算，支持加减乘除、幂运算、三角函数等。输入一个数学表达式字符串。";
    }

    @Override
    public String getParametersSchema() {
        return """
        {
            "type": "object",
            "properties": {
                "expression": {
                    "type": "string",
                    "description": "要计算的数学表达式，例如 '2 + 3 * 4' 或 'Math.sqrt(16)'"
                }
            },
            "required": ["expression"]
        }
        """;
    }

    @Override
    public ToolResult execute(String arguments) {
        try {
            var node = objectMapper.readTree(arguments);
            String expression = node.get("expression").asText();

            // Sanitize input - only allow safe math operations
            if (!expression.matches("^[0-9+\\-*/().%\\sMath.sqrtabspowceilfloorminmaxsinconsqrtlogPIEn]+$")) {
                return new ToolResult(false, "表达式包含不安全的字符");
            }

            // Use JavaScript engine for evaluation
            ScriptEngineManager manager = new ScriptEngineManager();
            ScriptEngine engine = manager.getEngineByName("JavaScript");

            if (engine == null) {
                // Fallback: try nashorn or simple evaluation
                return new ToolResult(false, "计算引擎不可用，请使用简单表达式");
            }

            Object result = engine.eval(expression);
            return new ToolResult(true, String.valueOf(result));

        } catch (Exception e) {
            log.error("Calculator error", e);
            return new ToolResult(false, "计算失败: " + e.getMessage());
        }
    }
}
