package com.force.pulse.users.dto;

import com.force.pulse.users.model.UserRoles;

import lombok.Data;

@Data
public class UserProfileDTO {

    private PersonalAccount accountDetails;

    private LocationDetail locationDetail;

    private String guardianContact;

    @Data
    public static class PersonalAccount {

        private String username;

        private String gender;

        private String email;

        private UserRoles userRole;

        private String phoneNumber;

    }

    @Data
    public static class LocationDetail {
        private String city;

        private String state;

        private String pinCode;
    }

}
