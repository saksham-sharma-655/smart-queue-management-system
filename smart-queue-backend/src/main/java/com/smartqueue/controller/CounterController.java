package com.smartqueue.controller;

import com.smartqueue.dto.request.CounterRequest;
import com.smartqueue.dto.response.ApiResponse;
import com.smartqueue.dto.response.CounterResponse;
import com.smartqueue.service.CounterService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/counters")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CounterController {

    @Autowired
    private CounterService counterService;

    // POST /api/counters  — ADMIN only
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CounterResponse>> createCounter(
            @Valid @RequestBody CounterRequest request) {
        CounterResponse counter = counterService.createCounter(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Counter created successfully", counter));
    }

    // GET /api/counters  — ADMIN: all | USER: active only
    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CounterResponse>>> getAllCounters(
            @RequestParam(defaultValue = "false") boolean activeOnly) {
        List<CounterResponse> counters = activeOnly
            ? counterService.getActiveCounters()
            : counterService.getAllCounters();
        return ResponseEntity.ok(ApiResponse.success("Counters fetched successfully", counters));
    }

    // GET /api/counters/active  — both roles
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CounterResponse>>> getActiveCounters() {
        return ResponseEntity.ok(
            ApiResponse.success("Active counters fetched", counterService.getActiveCounters()));
    }

    // GET /api/counters/{id}
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<CounterResponse>> getCounterById(@PathVariable Long id) {
        return ResponseEntity.ok(
            ApiResponse.success("Counter fetched", counterService.getCounterById(id)));
    }

    // PUT /api/counters/{id}  — ADMIN only
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CounterResponse>> updateCounter(
            @PathVariable Long id,
            @Valid @RequestBody CounterRequest request) {
        CounterResponse updated = counterService.updateCounter(id, request);
        return ResponseEntity.ok(ApiResponse.success("Counter updated successfully", updated));
    }

    // DELETE /api/counters/{id}  — ADMIN only
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCounter(@PathVariable Long id) {
        counterService.deleteCounter(id);
        return ResponseEntity.ok(ApiResponse.success("Counter deleted successfully"));
    }
}
