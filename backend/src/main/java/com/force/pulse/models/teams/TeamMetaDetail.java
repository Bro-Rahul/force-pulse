package com.force.pulse.models.teams;

import com.force.pulse.models.teams.teamMetaDetail.CricketMetaDetail;
import com.force.pulse.models.teams.teamMetaDetail.FootBallMetaDetail;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class TeamMetaDetail {

    private CricketMetaDetail cricketDetail;
    private FootBallMetaDetail footBallDetail;

}
