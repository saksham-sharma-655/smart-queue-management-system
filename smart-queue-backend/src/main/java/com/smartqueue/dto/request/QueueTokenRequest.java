package com.smartqueue.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class QueueTokenRequest {

    @NotNull(message = "Counter ID is required")
    private Long counterId;

    private String notes; // optional note from user
}
