package com.aiagent.agent.tools;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Slf4j
@Component
@RequiredArgsConstructor
public class WeatherTool implements Tool {

    private final ObjectMapper objectMapper;

    @Override
    public String getName() {
        return "get_weather";
    }

    @Override
    public String getDescription() {
        return "查询指定城市的天气信息。输入城市名称获取当前天气概况。";
    }

    @Override
    public String getParametersSchema() {
        return """
        {
            "type": "object",
            "properties": {
                "city": {
                    "type": "string",
                    "description": "城市名称，支持中英文，例如 'Beijing', '上海', 'Tokyo'"
                }
            },
            "required": ["city"]
        }
        """;
    }

    @Override
    public ToolResult execute(String arguments) {
        try {
            var node = objectMapper.readTree(arguments);
            String city = node.get("city").asText();

            // Use wttr.in - a free weather API that doesn't need API key
            String encodedCity = URLEncoder.encode(city, StandardCharsets.UTF_8);
            URL url = new URL("https://wttr.in/" + encodedCity + "?format=j1&lang=zh");

            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);

            StringBuilder response = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    response.append(line);
                }
            }

            // Parse the response
            var weatherJson = objectMapper.readTree(response.toString());
            var currentCondition = weatherJson.get("current_condition").get(0);

            String temp = currentCondition.get("temp_C").asText();
            String desc = currentCondition.get("weatherDesc").get(0).get("value").asText();
            String humidity = currentCondition.get("humidity").asText();
            String windSpeed = currentCondition.get("windspeedKmph").asText();

            String result = String.format(
                    "%s的天气：%s，温度 %s°C，湿度 %s%%，风速 %s km/h",
                    city, desc, temp, humidity, windSpeed);

            return new ToolResult(true, result);

        } catch (Exception e) {
            log.error("Weather tool error", e);
            return new ToolResult(false, "获取天气信息失败: " + e.getMessage());
        }
    }
}
