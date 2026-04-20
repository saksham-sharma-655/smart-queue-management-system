package com.smartqueue.service.impl;

import com.smartqueue.dto.request.QueueTokenRequest;
import com.smartqueue.dto.response.QueueTokenResponse;
import com.smartqueue.entity.Counter;
import com.smartqueue.entity.Counter.CounterStatus;
import com.smartqueue.entity.QueueToken;
import com.smartqueue.entity.QueueToken.TokenStatus;
import com.smartqueue.entity.User;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.CounterRepository;
import com.smartqueue.repository.QueueTokenRepository;
import com.smartqueue.repository.UserRepository;
import com.smartqueue.service.QueueTokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class QueueTokenServiceImpl implements QueueTokenService {

    @Autowired
    private QueueTokenRepository tokenRepository;

    @Autowired
    private CounterRepository counterRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public QueueTokenResponse joinQueue(QueueTokenRequest request, Long userId) {
        Counter counter = counterRepository.findById(request.getCounterId())
            .orElseThrow(() -> new ResourceNotFoundException("Counter", request.getCounterId()));

        if (counter.getStatus() == CounterStatus.INACTIVE) {
            throw new BadRequestException("Counter '" + counter.getName() + "' is currently inactive");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        // Prevent duplicate active tokens for same counter
        List<QueueToken> activeTokens = tokenRepository.findActiveTokensByUserId(userId);
        boolean alreadyInQueue = activeTokens.stream()
            .anyMatch(t -> t.getCounter().getId().equals(request.getCounterId()));
        if (alreadyInQueue) {
            throw new BadRequestException("You already have an active token for this counter");
        }

        // Generate next token number
        Integer nextNumber = tokenRepository.findMaxTokenNumberByCounterId(counter.getId()) + 1;
        String tokenCode = generateTokenCode(counter.getName(), nextNumber);

        QueueToken token = new QueueToken();
        token.setTokenNumber(nextNumber);
        token.setTokenCode(tokenCode);
        token.setStatus(TokenStatus.WAITING);
        token.setCounter(counter);
        token.setUser(user);
        token.setNotes(request.getNotes());

        QueueToken saved = tokenRepository.save(token);
        return mapToResponse(saved);
    }

    @Override
    public QueueTokenResponse getTokenById(Long id) {
        return mapToResponse(tokenRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Token", id)));
    }

    @Override
    public QueueTokenResponse getTokenByCode(String tokenCode) {
        return mapToResponse(tokenRepository.findByTokenCode(tokenCode)
            .orElseThrow(() -> new ResourceNotFoundException("Token not found with code: " + tokenCode)));
    }

    @Override
    public List<QueueTokenResponse> getMyTokens(Long userId) {
        return tokenRepository.findByUserIdOrderByIssuedAtDesc(userId)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public List<QueueTokenResponse> getActiveTokensForUser(Long userId) {
        return tokenRepository.findActiveTokensByUserId(userId)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public List<QueueTokenResponse> getQueueByCounter(Long counterId) {
        counterRepository.findById(counterId)
            .orElseThrow(() -> new ResourceNotFoundException("Counter", counterId));
        return tokenRepository.findTodaysTokensByCounterId(counterId)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public List<QueueTokenResponse> getWaitingQueueByCounter(Long counterId) {
        counterRepository.findById(counterId)
            .orElseThrow(() -> new ResourceNotFoundException("Counter", counterId));
        return tokenRepository.findByCounterIdAndStatusOrderByTokenNumberAsc(counterId, TokenStatus.WAITING)
            .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public QueueTokenResponse callNextToken(Long counterId) {
        counterRepository.findById(counterId)
            .orElseThrow(() -> new ResourceNotFoundException("Counter", counterId));

        QueueToken next = tokenRepository.findNextWaitingToken(counterId)
            .orElseThrow(() -> new BadRequestException("No tokens waiting in queue for this counter"));

        next.setStatus(TokenStatus.CALLED);
        next.setCalledAt(LocalDateTime.now());
        return mapToResponse(tokenRepository.save(next));
    }

    @Override
    @Transactional
    public QueueTokenResponse updateTokenStatus(Long tokenId, String statusStr) {
        QueueToken token = tokenRepository.findById(tokenId)
            .orElseThrow(() -> new ResourceNotFoundException("Token", tokenId));

        TokenStatus newStatus;
        try {
            newStatus = TokenStatus.valueOf(statusStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status: " + statusStr);
        }

        // Enforce valid transitions
        validateStatusTransition(token.getStatus(), newStatus);

        token.setStatus(newStatus);
        if (newStatus == TokenStatus.CALLED) token.setCalledAt(LocalDateTime.now());
        if (newStatus == TokenStatus.COMPLETED || newStatus == TokenStatus.SKIPPED) {
            token.setCompletedAt(LocalDateTime.now());
        }

        return mapToResponse(tokenRepository.save(token));
    }

    @Override
    @Transactional
    public QueueTokenResponse cancelToken(Long tokenId, Long userId) {
        QueueToken token = tokenRepository.findById(tokenId)
            .orElseThrow(() -> new ResourceNotFoundException("Token", tokenId));

        if (!token.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own tokens");
        }
        if (token.getStatus() == TokenStatus.COMPLETED || token.getStatus() == TokenStatus.CANCELLED) {
            throw new BadRequestException("Token is already " + token.getStatus().name().toLowerCase());
        }
        if (token.getStatus() == TokenStatus.SERVING) {
            throw new BadRequestException("Cannot cancel a token that is currently being served");
        }

        token.setStatus(TokenStatus.CANCELLED);
        token.setCompletedAt(LocalDateTime.now());
        return mapToResponse(tokenRepository.save(token));
    }

    // ─── Helpers ────────────────────────────────────────────────────────────────

    private void validateStatusTransition(TokenStatus current, TokenStatus next) {
        boolean valid = switch (current) {
            case WAITING   -> next == TokenStatus.CALLED || next == TokenStatus.CANCELLED;
            case CALLED    -> next == TokenStatus.SERVING || next == TokenStatus.SKIPPED || next == TokenStatus.WAITING;
            case SERVING   -> next == TokenStatus.COMPLETED || next == TokenStatus.SKIPPED;
            case COMPLETED, SKIPPED, CANCELLED -> false; // terminal states
        };
        if (!valid) {
            throw new BadRequestException(
                "Invalid status transition from " + current + " to " + next);
        }
    }

    private String generateTokenCode(String counterName, Integer number) {
        // Use first letter of counter name + zero-padded number e.g. "A-042"
        String prefix = counterName.trim().substring(0, 1).toUpperCase();
        return String.format("%s-%03d", prefix, number);
    }

    private QueueTokenResponse mapToResponse(QueueToken token) {
        Long peopleAhead = null;
        if (token.getStatus() == TokenStatus.WAITING) {
            peopleAhead = tokenRepository.countPeopleAheadInQueue(
                token.getCounter().getId(), token.getTokenNumber());
        }

        return new QueueTokenResponse(
            token.getId(),
            token.getTokenCode(),
            token.getTokenNumber(),
            token.getStatus().name(),
            token.getCounter().getId(),
            token.getCounter().getName(),
            token.getUser().getId(),
            token.getUser().getUsername(),
            token.getUser().getFullName(),
            token.getNotes(),
            token.getIssuedAt(),
            token.getCalledAt(),
            token.getCompletedAt(),
            peopleAhead
        );
    }
}
