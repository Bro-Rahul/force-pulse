package com.force.pulse.scoreBoard.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.scoreBoard.model.MatchEvent;

public interface MatchEventRepo extends JpaRepository<MatchEvent, Long> {

    List<MatchEvent> findByMatch_IdOrderBySequenceNumber(Long matchId);
}
