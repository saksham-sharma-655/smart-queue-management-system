package com.smartqueue.service;

import com.smartqueue.dto.request.CounterRequest;
import com.smartqueue.dto.response.CounterResponse;

import java.util.List;

public interface CounterService {
    CounterResponse createCounter(CounterRequest request);
    CounterResponse updateCounter(Long id, CounterRequest request);
    void deleteCounter(Long id);
    CounterResponse getCounterById(Long id);
    List<CounterResponse> getAllCounters();
    List<CounterResponse> getActiveCounters();
}
