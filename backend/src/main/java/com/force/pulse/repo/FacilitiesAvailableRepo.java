package com.force.pulse.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.force.pulse.models.FacilitiesDemands;

public interface FacilitiesAvailableRepo extends JpaRepository<FacilitiesDemands, Long> {

}
