package com.force.pulse.auth.mapper;

import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.force.pulse.auth.dto.RegisterOnBoardingRequest;
import com.force.pulse.users.model.Users;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;

@Mapper(componentModel = "spring")
public interface OnBoardingMapper {

    public void updatePlayerInfo(RegisterOnBoardingRequest.PlayerInfo request, @MappingTarget Users user);

    public void updatePlayerLocation(RegisterOnBoardingRequest.LocationDetail request, @MappingTarget Users user);

    /** Named after their Google account: the full name, else the first name, else the email. */
    default Users toNewUser(GoogleIdToken.Payload payload, String email) {
        String username = (String) payload.get("name");
        if (username == null)
            username = (String) payload.get("given_name");
        if (username == null)
            username = email;
        return toUser(email, username, payload.getSubject(), (String) payload.get("picture"));
    }

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "email", source = "email")
    @Mapping(target = "username", source = "username")
    @Mapping(target = "googleId", source = "googleId")
    @Mapping(target = "avatarUrl", source = "pictureUrl")
    public Users toUser(String email, String username, String googleId, String pictureUrl);

    /** For an account that existed before its owner first signed in with Google. */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "googleId", source = "googleId")
    @Mapping(target = "avatarUrl", source = "pictureUrl")
    public void linkGoogleAccount(String googleId, String pictureUrl, @MappingTarget Users user);
}
