package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.dto.auth.LoginResponse;
import com.force.pulse.dto.profile.UserProfileDTO;
import com.force.pulse.dto.tournamentAccessControl.ManagerDetails;
import com.force.pulse.dto.tournamentAccessControl.TournamentManagers;
import com.force.pulse.models.users.Users;

@Mapper(componentModel = "spring")
public interface UsersMapper {

    @Mapping(target = "token", source = "token")
    public LoginResponse toAuthenticatedResponse(Users user, String token);

    @Mapping(target = "accountDetails", source = "user")
    @Mapping(target = "locationDetail", source = "user")
    @Mapping(target = "locationDetail.pincode", source = "pinCode")
    UserProfileDTO toUserProfileDTO(Users user);

    void updateManagerDetails(ManagerDetails managerDetail, @MappingTarget TournamentManagers managers);

}
