package com.smartqueue.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateTokenStatusRequest {

    @NotBlank(message = "Status is required")
    private String status; // CALLED, SERVING, COMPLETED, SKIPPED, CANCELLED
}
