package com.careeros.adaptation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Spring Boot 3 + Spring AI starter endpoint matching the local-first adaptive engine.
 * Converts free-form daily journals into structured roadmap patches (DAG unlock, micro-recovery, fatigue guard).
 */
@RestController
@RequestMapping("/api/v1/journals")
public class JournalAdaptationController {

    private final ChatClient chatClient;

    public JournalAdaptationController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public record JournalRequest(@NotBlank String text) {}

    public record RoadmapPatch(
            String kind,      // add | move | warn | trim
            String label,     // COMPLETE | UNLOCK | RESCHEDULE | RECOVERY_PLAN | FATIGUE_GUARD
            String topicId,
            String reason
    ) {}

    public record JournalAnalysisResponse(
            List<String> completedTopics,
            List<String> skippedTopics,
            int dsaCount,
            boolean gymCompleted,
            int distractionMinutes,
            String energy,
            List<RoadmapPatch> patches,
            String honestMentorTip
    ) {}

    @PostMapping("/analyze-and-adapt")
    public ResponseEntity<JournalAnalysisResponse> analyzeAndAdapt(
            @AuthenticationPrincipal Jwt principal,
            @Valid @RequestBody JournalRequest request
    ) {
        UUID userId = UUID.fromString(principal.getSubject());
        // Structured output call via Spring AI (OpenAI / Gemini adapter)
        JournalAnalysisResponse analysis = chatClient.prompt()
                .system("""
                    You are CareerOS, a pragmatic senior software engineer & adaptive roadmap optimizer.
                    Parse the user's daily journal, respect college 7AM-7PM, 1.5h gym, 7-8h sleep.
                    Never blindly push the entire schedule forward; split skipped items into 20-min micro-blocks,
                    unlock downstream prerequisites when completed, and trigger fatigue guards when tired.
                    """)
                .user("User=" + userId + "\nJournal:\n" + request.text())
                .call()
                .entity(JournalAnalysisResponse.class);

        return ResponseEntity.ok(analysis);
    }
}
