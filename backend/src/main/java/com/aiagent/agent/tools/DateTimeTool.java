package com.aiagent.agent.tools;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

@Component
@RequiredArgsConstructor
public class DateTimeTool implements Tool {

    private final ObjectMapper objectMapper;

    @Override
    public String getName() {
        return "get_current_time";
    }

    @Override
    public String getDescription() {
        return "获取当前的日期和时间，可以指定时区。默认返回 Asia/Shanghai 时区的时间。";
    }

    @Override
    public String getParametersSchema() {
        return """
        {
            "type": "object",
            "properties": {
                "timezone": {
                    "type": "string",
                    "description": "IANA时区标识符，例如 'Asia/Shanghai', 'America/New_York', 'Europe/London'",
                    "default": "Asia/Shanghai"
                }
            }
        }
        """;
    }

    @Override
    public ToolResult execute(String arguments) {
        try {
            String timezone = "Asia/Shanghai";
            if (arguments != null && !arguments.isBlank() && !arguments.equals("{}")) {
                var node = objectMapper.readTree(arguments);
                if (node.has("timezone")) {
                    timezone = node.get("timezone").asText();
                }
            }

            ZonedDateTime now = ZonedDateTime.now(ZoneId.of(timezone));
            String formatted = now.format(DateTimeFormatter.ofPattern(
                    "yyyy年MM月dd日 HH:mm:ss z"));

            return new ToolResult(true, "当前时间: " + formatted + " (星期" +
                    now.getDayOfWeek().getValue() + ")");

        } catch (Exception e) {
            // Fallback to system time
            return new ToolResult(true, "当前系统时间: " +
                    java.time.LocalDateTime.now()
                            .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        }
    }
}
