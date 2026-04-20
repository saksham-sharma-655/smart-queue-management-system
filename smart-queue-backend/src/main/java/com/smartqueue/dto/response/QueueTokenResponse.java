package com.smartqueue.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QueueTokenResponse {
    private Long id;
    private String tokenCode;       // e.g. "A-042"
    private Integer tokenNumber;
    private String status;
    private Long counterId;
    private String counterName;
    private Long userId;
    private String userName;
    private String userFullName;
    private String notes;
    private LocalDateTime issuedAt;
    private LocalDateTime calledAt;
    private LocalDateTime completedAt;
    private Long peopleAhead;       // how many tokens are ahead in queue
}
