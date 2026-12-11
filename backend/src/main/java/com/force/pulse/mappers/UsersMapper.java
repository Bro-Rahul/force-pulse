package com.force.pulse.mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.force.pulse.dto.auth.LoginResponse;
import com.force.pulse.models.Users;

@Mapper(componentModel = "spring")
public interface UsersMapper {

    @Mapping(target = "token", source = "token")
    public LoginResponse toAuthenticatedResponse(Users user, String token);

}
