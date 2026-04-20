package com.smartqueue.repository;

import com.smartqueue.entity.Counter;
import com.smartqueue.entity.Counter.CounterStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CounterRepository extends JpaRepository<Counter, Long> {

    List<Counter> findByStatus(CounterStatus status);

    Boolean existsByName(String name);
}
