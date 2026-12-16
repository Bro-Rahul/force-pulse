package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;

import com.force.pulse.dto.auth.RegisterOnBoardingRequest;
import com.force.pulse.models.users.Users;

@Mapper(componentModel = "spring")
public interface OnBoardingMapper {

    public void updatePlayerInfo(RegisterOnBoardingRequest.PlayerInfo request, @MappingTarget Users user);

    public void updatePlayerLocation(RegisterOnBoardingRequest.LocationDetail request, @MappingTarget Users user);
}
