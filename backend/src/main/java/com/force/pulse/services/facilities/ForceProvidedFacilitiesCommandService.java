package com.force.pulse.services.facilities;

import java.util.List;

import org.springframework.stereotype.Service;

import com.force.pulse.dto.Forcefacility.FacilitiesDemandsRequest;
import com.force.pulse.mappers.FacilitiesMapper;
import com.force.pulse.models.FacilitiesDemands;
import com.force.pulse.models.tournaments.Tournaments;
import com.force.pulse.repo.FacilitiesAvailableRepo;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ForceProvidedFacilitiesCommandService {

    private final FacilitiesAvailableRepo facilitiesAvailableRepo;
    private final FacilitiesMapper facilitiesMapper;

    @Transactional
    public List<FacilitiesDemands> setTournamentFacilities(List<FacilitiesDemandsRequest> facilitiesDemandsRequests,
            Tournaments tournament) {
        List<FacilitiesDemands> facilitiesDemands = facilitiesDemandsRequests.stream()
                .map(item -> facilitiesMapper.toEntity(item, tournament)).toList();

        return facilitiesAvailableRepo.saveAll(facilitiesDemands);
    }

}
