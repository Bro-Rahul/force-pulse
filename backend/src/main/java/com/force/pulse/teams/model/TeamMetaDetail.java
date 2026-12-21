package com.force.pulse.teams.model;

import com.force.pulse.teams.model.metaDetail.CricketMetaDetail;
import com.force.pulse.teams.model.metaDetail.FootBallMetaDetail;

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
