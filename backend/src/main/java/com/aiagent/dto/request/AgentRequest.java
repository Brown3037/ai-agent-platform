package com.aiagent.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.List;

@Data
public class AgentRequest {
    @NotBlank(message = "名称不能为空")
    @Size(min = 1, max = 200, message = "名称长度1-200位")
    private String name;

    @Size(max = 2000, message = "描述长度不超过2000位")
    private String description;

    @Size(max = 5000, message = "系统提示词长度不超过5000位")
    private String systemPrompt;

    private String model;

    private Double temperature;

    private Integer maxTokens;

    private List<String> tools;
}
