package com.smartqueue.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CounterRequest {

    @NotBlank(message = "Counter name is required")
    @Size(min = 2, max = 100, message = "Counter name must be between 2 and 100 characters")
    private String name;

    @Size(max = 255, message = "Description cannot exceed 255 characters")
    private String description;

    private String status; // "ACTIVE" or "INACTIVE" — optional on create
}
