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
import java.util.regex.Pattern;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSearchTool implements Tool {

    private final ObjectMapper objectMapper;

    private static final Pattern HTML_TAG = Pattern.compile("<[^>]*>");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    @Override
    public String getName() {
        return "web_search";
    }

    @Override
    public String getDescription() {
        return "在互联网上搜索信息。输入搜索关键词，返回搜索结果摘要。使用此工具获取最新信息和实时数据。";
    }

    @Override
    public String getParametersSchema() {
        return """
        {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "搜索关键词或问题"
                }
            },
            "required": ["query"]
        }
        """;
    }

    @Override
    public ToolResult execute(String arguments) {
        try {
            var node = objectMapper.readTree(arguments);
            String query = node.get("query").asText();

            // Use DuckDuckGo Instant Answer API (no API key required)
            String encodedQuery = URLEncoder.encode(query, StandardCharsets.UTF_8);
            URL url = new URL("https://api.duckduckgo.com/?q=" + encodedQuery +
                    "&format=json&no_html=1&skip_disambig=1");

            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("User-Agent",
                    "Mozilla/5.0 (compatible; AI-Agent/1.0)");

            StringBuilder response = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    response.append(line);
                }
            }

            var searchJson = objectMapper.readTree(response.toString());

            // Extract Abstract
            StringBuilder result = new StringBuilder();
            String abstractText = searchJson.get("AbstractText").asText();
            String abstractSource = searchJson.get("AbstractSource").asText();
            String abstractUrl = searchJson.get("AbstractURL").asText();

            if (!abstractText.isBlank()) {
                result.append("📖 ").append(abstractText).append("\n");
                if (!abstractSource.isBlank()) {
                    result.append("来源: ").append(abstractSource);
                }
                if (!abstractUrl.isBlank()) {
                    result.append(" (").append(abstractUrl).append(")");
                }
            }

            // Extract Related Topics
            var relatedTopics = searchJson.get("RelatedTopics");
            if (relatedTopics != null && relatedTopics.isArray() && relatedTopics.size() > 0) {
                result.append("\n\n🔗 相关结果:\n");
                int count = 0;
                for (var topic : relatedTopics) {
                    if (count >= 3) break;
                    if (topic.has("Text")) {
                        String text = topic.get("Text").asText();
                        text = HTML_TAG.matcher(text).replaceAll("");
                        text = WHITESPACE.matcher(text).replaceAll(" ").trim();
                        if (text.length() > 200) {
                            text = text.substring(0, 200) + "...";
                        }
                        result.append(count + 1).append(". ").append(text).append("\n");
                        count++;
                    }
                }
            }

            if (result.isEmpty()) {
                result.append("未找到与 \"").append(query).append("\" 相关的搜索结果。请尝试其他关键词。");
            }

            return new ToolResult(true, result.toString());

        } catch (Exception e) {
            log.error("Web search error", e);
            return new ToolResult(false, "搜索失败: " + e.getMessage() +
                    "。请检查网络连接或稍后重试。");
        }
    }
}
