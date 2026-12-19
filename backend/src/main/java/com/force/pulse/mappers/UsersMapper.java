package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.dto.auth.LoginResponse;
import com.force.pulse.dto.profile.UserProfileDTO;
import com.force.pulse.dto.teams.tournamentRegisteration.PlayerRegisterationRequest;
import com.force.pulse.dto.tournamentAccessControl.ManagerDetailsResponse;
import com.force.pulse.dto.tournamentAccessControl.TournamentManagersResponse;
import com.force.pulse.models.users.Users;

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
