package com.force.pulse.auth.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;

import com.force.pulse.auth.dto.RegisterOnBoardingRequest;
import com.force.pulse.users.model.Users;

@Mapper(componentModel = "spring")
public interface OnBoardingMapper {

    public void updatePlayerInfo(RegisterOnBoardingRequest.PlayerInfo request, @MappingTarget Users user);

    public void updatePlayerLocation(RegisterOnBoardingRequest.LocationDetail request, @MappingTarget Users user);
}
