package com.smartqueue.repository;

import com.smartqueue.entity.QueueToken;
import com.smartqueue.entity.QueueToken.TokenStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QueueTokenRepository extends JpaRepository<QueueToken, Long> {

    // All tokens for a counter with a given status
    List<QueueToken> findByCounterIdAndStatusOrderByTokenNumberAsc(Long counterId, TokenStatus status);

    // All tokens for a specific user
    List<QueueToken> findByUserIdOrderByIssuedAtDesc(Long userId);

    // Active tokens for a user (WAITING or CALLED)
    @Query("SELECT t FROM QueueToken t WHERE t.user.id = :userId AND t.status IN ('WAITING', 'CALLED', 'SERVING')")
    List<QueueToken> findActiveTokensByUserId(@Param("userId") Long userId);

    // Latest token number for a counter (for auto-increment)
    @Query("SELECT COALESCE(MAX(t.tokenNumber), 0) FROM QueueToken t WHERE t.counter.id = :counterId")
    Integer findMaxTokenNumberByCounterId(@Param("counterId") Long counterId);

    // Find token by its code
    Optional<QueueToken> findByTokenCode(String tokenCode);

    // Count how many are waiting before a specific token
    @Query("SELECT COUNT(t) FROM QueueToken t WHERE t.counter.id = :counterId AND t.status = 'WAITING' AND t.tokenNumber < :tokenNumber")
    Long countPeopleAheadInQueue(@Param("counterId") Long counterId, @Param("tokenNumber") Integer tokenNumber);

    // All tokens for a counter ordered by token number
    List<QueueToken> findByCounterIdOrderByTokenNumberAsc(Long counterId);

    // Today's tokens for a counter
    @Query("SELECT t FROM QueueToken t WHERE t.counter.id = :counterId AND DATE(t.issuedAt) = CURRENT_DATE ORDER BY t.tokenNumber ASC")
    List<QueueToken> findTodaysTokensByCounterId(@Param("counterId") Long counterId);

    // Next waiting token for a counter
    @Query("SELECT t FROM QueueToken t WHERE t.counter.id = :counterId AND t.status = 'WAITING' ORDER BY t.tokenNumber ASC LIMIT 1")
    Optional<QueueToken> findNextWaitingToken(@Param("counterId") Long counterId);
}
