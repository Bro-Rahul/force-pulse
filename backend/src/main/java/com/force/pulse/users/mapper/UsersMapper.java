package com.force.pulse.users.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.auth.dto.LoginResponse;
import com.force.pulse.users.dto.UserProfileDTO;
import com.force.pulse.tournamentTeam.dto.PlayerRegisterationRequest;
import com.force.pulse.tournamentAccess.dto.ManagerDetailsResponse;
import com.force.pulse.tournamentAccess.dto.TournamentManagersResponse;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface UsersMapper {

    @Mapping(target = "token", source = "token")
    public LoginResponse toAuthenticatedResponse(Users user, String token);

    @Mapping(target = "accountDetails", source = "user")
    @Mapping(target = "locationDetail.state", source = "user.state")
    @Mapping(target = "locationDetail.city", source = "user.city")
    @Mapping(target = "locationDetail.pinCode", source = "user.pinCode")
    UserProfileDTO toUserProfileDTO(Users user);

    void updateManagerDetails(ManagerDetailsResponse managerDetail, @MappingTarget TournamentManagersResponse managers);

    Users toNewUser(PlayerRegisterationRequest request);
}
