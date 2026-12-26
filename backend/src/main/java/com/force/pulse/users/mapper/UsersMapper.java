package com.force.pulse.users.mapper;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import com.force.pulse.auth.dto.LoginResponse;
import com.force.pulse.users.dto.EditLocationDetailsRequest;
import com.force.pulse.users.dto.EditUserProfileRequest;
import com.force.pulse.users.dto.UserProfileDTO;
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

    /** Whatever was left out stays as it is. The service has already cleaned up the phone number. */
    default void updateProfile(EditUserProfileRequest request, String phone, @MappingTarget Users user) {
        updateContact(request, phone, user);
        updateLocation(request.getLocationDetail(), user);
    }

    @BeanMapping(ignoreByDefault = true, nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "username", source = "request.username")
    @Mapping(target = "guardianContact", source = "request.guardianContact")
    @Mapping(target = "phoneNumber", source = "phone")
    void updateContact(EditUserProfileRequest request, String phone, @MappingTarget Users user);

    /** Does nothing without a location. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "city", source = "city")
    @Mapping(target = "state", source = "state")
    @Mapping(target = "pinCode", source = "pincode")
    void updateLocation(EditLocationDetailsRequest request, @MappingTarget Users user);
}
