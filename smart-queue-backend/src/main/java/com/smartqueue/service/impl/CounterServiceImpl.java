package com.smartqueue.service.impl;

import com.smartqueue.dto.request.CounterRequest;
import com.smartqueue.dto.response.CounterResponse;
import com.smartqueue.entity.Counter;
import com.smartqueue.entity.Counter.CounterStatus;
import com.smartqueue.entity.QueueToken.TokenStatus;
import com.smartqueue.exception.BadRequestException;
import com.smartqueue.exception.ResourceNotFoundException;
import com.smartqueue.repository.CounterRepository;
import com.smartqueue.repository.QueueTokenRepository;
import com.smartqueue.service.CounterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CounterServiceImpl implements CounterService {

    @Autowired
    private CounterRepository counterRepository;

    @Autowired
    private QueueTokenRepository queueTokenRepository;

    @Override
    @Transactional
    public CounterResponse createCounter(CounterRequest request) {
        if (counterRepository.existsByName(request.getName())) {
            throw new BadRequestException("Counter with name '" + request.getName() + "' already exists");
        }
        Counter counter = new Counter();
        counter.setName(request.getName());
        counter.setDescription(request.getDescription());
        counter.setStatus(CounterStatus.ACTIVE);
        Counter saved = counterRepository.save(counter);
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public CounterResponse updateCounter(Long id, CounterRequest request) {
        Counter counter = counterRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Counter", id));
        counter.setName(request.getName());
        counter.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            try {
                counter.setStatus(CounterStatus.valueOf(request.getStatus().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid status: " + request.getStatus() + ". Use ACTIVE or INACTIVE");
            }
        }
        return mapToResponse(counterRepository.save(counter));
    }

    @Override
    @Transactional
    public void deleteCounter(Long id) {
        Counter counter = counterRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Counter", id));
        counterRepository.delete(counter);
    }

    @Override
    public CounterResponse getCounterById(Long id) {
        Counter counter = counterRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Counter", id));
        return mapToResponse(counter);
    }

    @Override
    public List<CounterResponse> getAllCounters() {
        return counterRepository.findAll().stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }

    @Override
    public List<CounterResponse> getActiveCounters() {
        return counterRepository.findByStatus(CounterStatus.ACTIVE).stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }

    private CounterResponse mapToResponse(Counter counter) {
        long waitingCount = queueTokenRepository
            .findByCounterIdAndStatusOrderByTokenNumberAsc(counter.getId(), TokenStatus.WAITING)
            .size();

        // Find the token currently being served (SERVING or CALLED)
        Integer currentToken = queueTokenRepository
            .findByCounterIdAndStatusOrderByTokenNumberAsc(counter.getId(), TokenStatus.SERVING)
            .stream().findFirst()
            .map(t -> t.getTokenNumber())
            .orElse(
                queueTokenRepository
                    .findByCounterIdAndStatusOrderByTokenNumberAsc(counter.getId(), TokenStatus.CALLED)
                    .stream().findFirst()
                    .map(t -> t.getTokenNumber())
                    .orElse(null)
            );

        return new CounterResponse(
            counter.getId(),
            counter.getName(),
            counter.getDescription(),
            counter.getStatus().name(),
            counter.getCreatedAt(),
            waitingCount,
            currentToken
        );
    }
}
