package com.smartqueue.service;

import com.smartqueue.dto.request.QueueTokenRequest;
import com.smartqueue.dto.response.QueueTokenResponse;

import java.util.List;

public interface QueueTokenService {
    QueueTokenResponse joinQueue(QueueTokenRequest request, Long userId);
    QueueTokenResponse getTokenById(Long id);
    QueueTokenResponse getTokenByCode(String tokenCode);
    List<QueueTokenResponse> getMyTokens(Long userId);
    List<QueueTokenResponse> getActiveTokensForUser(Long userId);
    List<QueueTokenResponse> getQueueByCounter(Long counterId);
    List<QueueTokenResponse> getWaitingQueueByCounter(Long counterId);
    QueueTokenResponse callNextToken(Long counterId);
    QueueTokenResponse updateTokenStatus(Long tokenId, String status);
    QueueTokenResponse cancelToken(Long tokenId, Long userId);
}
