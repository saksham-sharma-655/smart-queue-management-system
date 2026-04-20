package com.smartqueue.controller;

import com.smartqueue.dto.request.QueueTokenRequest;
import com.smartqueue.dto.request.UpdateTokenStatusRequest;
import com.smartqueue.dto.response.ApiResponse;
import com.smartqueue.dto.response.QueueTokenResponse;
import com.smartqueue.security.UserDetailsImpl;
import com.smartqueue.service.QueueTokenService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queue")
@CrossOrigin(origins = "*", maxAge = 3600)
public class QueueController {

    @Autowired
    private QueueTokenService queueTokenService;

    // ─── USER endpoints ──────────────────────────────────────────────────────

    // POST /api/queue/join  — join a counter's queue
    @PostMapping("/join")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<QueueTokenResponse>> joinQueue(
            @Valid @RequestBody QueueTokenRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        QueueTokenResponse token = queueTokenService.joinQueue(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Token issued successfully. Your token: " + token.getTokenCode(), token));
    }

    // GET /api/queue/my-tokens  — view logged-in user's token history
    @GetMapping("/my-tokens")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueTokenResponse>>> getMyTokens(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<QueueTokenResponse> tokens = queueTokenService.getMyTokens(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Your tokens fetched", tokens));
    }

    // GET /api/queue/my-tokens/active  — only active (WAITING, CALLED, SERVING) tokens
    @GetMapping("/my-tokens/active")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueTokenResponse>>> getMyActiveTokens(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        List<QueueTokenResponse> tokens = queueTokenService.getActiveTokensForUser(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Active tokens fetched", tokens));
    }

    // GET /api/queue/token/{id}  — get token details by ID
    @GetMapping("/token/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<QueueTokenResponse>> getTokenById(@PathVariable Long id) {
        return ResponseEntity.ok(
            ApiResponse.success("Token fetched", queueTokenService.getTokenById(id)));
    }

    // GET /api/queue/token/code/{code}  — get token by code (e.g. A-042)
    @GetMapping("/token/code/{code}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<QueueTokenResponse>> getTokenByCode(@PathVariable String code) {
        return ResponseEntity.ok(
            ApiResponse.success("Token fetched", queueTokenService.getTokenByCode(code)));
    }

    // DELETE /api/queue/token/{id}/cancel  — user cancels their own token
    @DeleteMapping("/token/{id}/cancel")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<QueueTokenResponse>> cancelToken(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        QueueTokenResponse token = queueTokenService.cancelToken(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Token cancelled successfully", token));
    }

    // ─── ADMIN endpoints ─────────────────────────────────────────────────────

    // GET /api/queue/counter/{counterId}  — full queue for a counter (today's tokens)
    @GetMapping("/counter/{counterId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueTokenResponse>>> getQueueByCounter(
            @PathVariable Long counterId) {
        List<QueueTokenResponse> queue = queueTokenService.getQueueByCounter(counterId);
        return ResponseEntity.ok(ApiResponse.success("Queue fetched for counter", queue));
    }

    // GET /api/queue/counter/{counterId}/waiting  — only WAITING tokens
    @GetMapping("/counter/{counterId}/waiting")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<QueueTokenResponse>>> getWaitingQueue(
            @PathVariable Long counterId) {
        List<QueueTokenResponse> queue = queueTokenService.getWaitingQueueByCounter(counterId);
        return ResponseEntity.ok(ApiResponse.success("Waiting queue fetched", queue));
    }

    // POST /api/queue/counter/{counterId}/call-next  — call next token (ADMIN)
    @PostMapping("/counter/{counterId}/call-next")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QueueTokenResponse>> callNextToken(
            @PathVariable Long counterId) {
        QueueTokenResponse token = queueTokenService.callNextToken(counterId);
        return ResponseEntity.ok(
            ApiResponse.success("Token " + token.getTokenCode() + " has been called", token));
    }

    // PUT /api/queue/token/{id}/status  — update token status (ADMIN)
    @PutMapping("/token/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QueueTokenResponse>> updateTokenStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTokenStatusRequest request) {
        QueueTokenResponse token = queueTokenService.updateTokenStatus(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Token status updated to " + request.getStatus(), token));
    }
}
