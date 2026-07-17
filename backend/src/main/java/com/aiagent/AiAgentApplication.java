package com.aiagent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AiAgentApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiAgentApplication.class, args);
        System.out.println("""
                
                ╔═══════════════════════════════════════════╗
                ║     🚀 AI Agent Platform Started!         ║
                ║     Backend:  http://localhost:8080        ║
                ║     H2 Console: http://localhost:8080/h2   ║
                ╚═══════════════════════════════════════════╝
                """);
    }
}
