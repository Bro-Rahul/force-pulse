package com.force.pulse.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;

import com.force.pulse.auctions.dto.AuctionPlayerRequest;
import com.force.pulse.auctions.dto.AuctionRequest;
import com.force.pulse.auctions.mapper.AuctionMapper;
import com.force.pulse.auctions.mapper.OverlayMapper;
import com.force.pulse.auctions.model.Auction;
import com.force.pulse.auctions.model.AuctionBid;
import com.force.pulse.auctions.model.AuctionCategory;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.BidStep;
import com.force.pulse.auctions.model.LiveStatus;
import com.force.pulse.auctions.model.PlayerField;
import com.force.pulse.auctions.model.RtmStage;
import com.force.pulse.auctions.service.AuctionBoard;
import com.force.pulse.auth.mapper.OnBoardingMapper;
import com.force.pulse.common.model.AvailableSports;
import com.force.pulse.matches.dto.MatchRequest;
import com.force.pulse.matches.mapper.MatchMapper;
import com.force.pulse.matches.model.Fixture;
import com.force.pulse.matches.model.MatchResult;
import com.force.pulse.matches.model.TournamentMatch;
import com.force.pulse.teams.dto.CreateNewTeamRequest;
import com.force.pulse.teams.mapper.TeamMapper;
import com.force.pulse.teams.model.InvitedPlayer;
import com.force.pulse.teams.model.Teams;
import com.force.pulse.tournamentTeam.mapper.TournamentTeamMapper;
import com.force.pulse.tournamentTeam.model.TournamentTeamMember;
import com.force.pulse.tournamentTeam.model.TournamentTeams;
import com.force.pulse.tournaments.model.Tournaments;
import com.force.pulse.users.dto.EditLocationDetailsRequest;
import com.force.pulse.users.dto.EditUserProfileRequest;
import com.force.pulse.users.mapper.UsersMapper;
import com.force.pulse.users.model.Users;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;

/** The mappings with rules of their own. They need no database. */
class MapperTests {

    private final MatchMapper matches = Mappers.getMapper(MatchMapper.class);
    private final TeamMapper teams = Mappers.getMapper(TeamMapper.class);
    private final TournamentTeamMapper entries = Mappers.getMapper(TournamentTeamMapper.class);
    private final AuctionMapper auctions = Mappers.getMapper(AuctionMapper.class);
    private final OverlayMapper overlays = Mappers.getMapper(OverlayMapper.class);
    private final UsersMapper users = Mappers.getMapper(UsersMapper.class);
    private final OnBoardingMapper onBoarding = Mappers.getMapper(OnBoardingMapper.class);

    @Test
    void matchUsesTheTournamentsVenueUnlessItHasItsOwn() {
        Tournaments tournament = tournament();
        TournamentMatch match = new TournamentMatch(new Fixture(tournament, "Finals"));
        TournamentTeams a = entry(1L, tournament);
        TournamentTeams b = entry(2L, tournament);

        matches.updateMatch(new MatchRequest(1L, 2L, LocalDateTime.MIN, "  "), a, b, match);
        assertThat(matches.toResponse(match).venue()).isEqualTo("Main ground");
        assertThat(matches.toResponse(match).winnerId()).isNull();

        matches.updateMatch(new MatchRequest(1L, 2L, null, " Court 2 "), a, b, match);
        match.setResult(MatchResult.TEAM_B_WON);
        var response = matches.toResponse(match);
        assertThat(response.venue()).isEqualTo("Court 2");
        assertThat(response.startTime()).isNull();
        assertThat(response.winnerId()).isEqualTo(2L);
        assertThat(response.fixtureName()).isEqualTo("Finals");
        assertThat(response.tournamentSlug()).isEqualTo("cup");
    }

    @Test
    void onlyTheOwnerSeesTheTeamCodeAndInviteDetails() {
        Teams team = team();
        InvitedPlayer invited = new InvitedPlayer();
        invited.setName("Asha");
        invited.setPhoneNumber("9876543210");

        var own = teams.toTeamResponse(team, List.of(), List.of(invited), true);
        assertThat(own.getTeamCode()).isEqualTo(team.getTeamCode());
        assertThat(own.getInvitedPlayers().getFirst().phoneNumber()).isEqualTo("9876543210");
        assertThat(own.getInvitedPlayers().getFirst().inviteToken()).isEqualTo(invited.getInviteToken());

        var other = teams.toTeamResponse(team, List.of(), List.of(invited), false);
        assertThat(other.getTeamCode()).isNull();
        assertThat(other.getInvitedPlayers().getFirst().name()).isEqualTo("Asha");
        assertThat(other.getInvitedPlayers().getFirst().phoneNumber()).isNull();
        assertThat(other.getInvitedPlayers().getFirst().inviteToken()).isNull();
    }

    @Test
    void teamUpdateKeepsSportAndSlugAndSavesMissingTextAsEmpty() {
        Teams team = team();
        teams.updateDetails(new CreateNewTeamRequest("New", AvailableSports.CRICKET, null, " Pune "), team);
        assertThat(team.getName()).isEqualTo("New");
        assertThat(team.getTeamBio()).isEmpty();
        assertThat(team.getAddress()).isEqualTo("Pune");
        assertThat(team.getSport()).isEqualTo(AvailableSports.FOOTBALL);
        assertThat(team.getSlug()).isEqualTo("lions");
    }

    @Test
    void newRowsNeverTakeAnIdFromWhatTheyAreMadeOf() {
        Users user = new Users();
        user.setId(7L);
        assertThat(teams.toMember(team(), user, null).getId()).isNull();
        assertThat(entries.toCopy(team(), tournament(), null).getId()).isNull();
    }

    @Test
    void joinCodeIsOnlyForManagersAndTheTeamMayBeGone() {
        TournamentTeams copy = entries.toCopy(team(), tournament(), " ");
        copy.addMember(new TournamentTeamMember("Ravi", null, null));
        assertThat(copy.getName()).isEqualTo("Lions");
        assertThat(copy.getBanner()).isEqualTo("team/lions.png");
        assertThat(entries.toCopy(team(), tournament(), " Lions B ").getName()).isEqualTo("Lions B");
        assertThat(entries.toResponse(copy, true).joinCode()).isEqualTo(copy.getJoinCode());
        assertThat(entries.toResponse(copy, true).teamId()).isEqualTo(5L);

        copy.setTeam(null);
        var response = entries.toResponse(copy, false);
        assertThat(response.joinCode()).isNull();
        assertThat(response.teamId()).isNull();
        assertThat(response.adminId()).isNull();
        assertThat(response.players().getFirst().username()).isEqualTo("Ravi");
        assertThat(response.players().getFirst().id()).isNull();
    }

    @Test
    void profileEditOnlyChangesWhatWasSent() {
        Users user = new Users();
        user.setUsername("Old");
        user.setCity("Pune");
        user.setPhoneNumber("9876543210");

        users.updateProfile(new EditUserProfileRequest("New", null, null, null), null, user);
        assertThat(user.getUsername()).isEqualTo("New");
        assertThat(user.getCity()).isEqualTo("Pune");
        assertThat(user.getPhoneNumber()).isEqualTo("9876543210");

        users.updateProfile(new EditUserProfileRequest(null, null, "+91 91234 56789",
                new EditLocationDetailsRequest("Delhi", "110001", "Delhi")), "9123456789", user);
        assertThat(user.getUsername()).isEqualTo("New");
        assertThat(user.getPhoneNumber()).isEqualTo("9123456789");
        assertThat(user.getPinCode()).isEqualTo("110001");
    }

    @Test
    void newUserIsNamedAfterTheirGoogleAccountOrEmail() {
        GoogleIdToken.Payload payload = new GoogleIdToken.Payload();
        payload.setSubject("g1");
        assertThat(onBoarding.toNewUser(payload, "a@b.c").getUsername()).isEqualTo("a@b.c");
        payload.set("given_name", "Asha");
        assertThat(onBoarding.toNewUser(payload, "a@b.c").getUsername()).isEqualTo("Asha");
        payload.set("name", "Asha Rao");
        assertThat(onBoarding.toNewUser(payload, "a@b.c").getUsername()).isEqualTo("Asha Rao");
        assertThat(onBoarding.toNewUser(payload, "a@b.c").getGoogleId()).isEqualTo("g1");
    }

    @Test
    void auctionUpdatesReplaceImmutableValuesAndClearRelations() {
        Auction auction = new Auction();
        auction.setTournament(tournament());
        auction.setBidSteps(List.of(new BidStep(0, 1)));
        auctions.updateRules(new AuctionRequest(" IPL ", AvailableSports.CRICKET, null, 1000, 1, 5, 10, 1,
                List.of()), null, List.of(new BidStep(0, 50)), auction);
        assertThat(auction.getName()).isEqualTo("IPL");
        assertThat(auction.getTournament()).isNull();
        assertThat(auction.getBidSteps()).containsExactly(new BidStep(0, 50));

        AuctionPlayer player = new AuctionPlayer();
        player.setCategory(new AuctionCategory());
        player.setPreviousTeam(new AuctionTeam());
        // details starts as Map.of(), which can't be cleared.
        auctions.updatePlayer(new AuctionPlayerRequest(" Ravi ", null, " ", 999L, null, Map.of()), auction, null, 20,
                null, Map.of("f1", "24"), "p.png", player);
        assertThat(player.getName()).isEqualTo("Ravi");
        assertThat(player.getRole()).isNull();
        assertThat(player.getCategory()).isNull();
        assertThat(player.getPreviousTeam()).isNull();
        assertThat(player.getBasePrice()).isEqualTo(20);
        assertThat(player.getDetails()).containsExactly(Map.entry("f1", "24"));
    }

    @Test
    void auctionResponsesHaveTheBoardsSums() {
        Auction auction = new Auction();
        auction.setId(1L);
        auction.setName("IPL");
        auction.setPurse(1000);
        auction.setMinPlayers(1);
        auction.setMaxPlayers(5);
        auction.setBasePrice(10);
        auction.setRtmCards(1);
        auction.setBidSteps(List.of(new BidStep(0, 50)));
        auction.setPlayerFields(List.of(new PlayerField("f1", "Age", true, true),
                new PlayerField("f2", "Private", true, false)));
        AuctionTeam a = auctionTeam(11L);
        AuctionTeam b = auctionTeam(12L);
        AuctionPlayer sold = auctionPlayer(21L, "Sold");
        sold.sellTo(a, 300, false);
        AuctionPlayer current = auctionPlayer(22L, "Current");
        current.setPreviousTeam(b);
        current.setDetails(Map.of("f1", "24", "f2", "secret"));
        auction.setCurrentPlayer(current);
        auction.setStatus(LiveStatus.BIDDING);
        AuctionBoard board = new AuctionBoard(auction, List.of(a, b), List.of(), List.of(sold, current),
                List.of(new AuctionBid(current, a, 100)));

        var response = auctions.toResponse(board);
        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.currentPlayerId()).isEqualTo(22L);
        assertThat(response.nextBid()).isEqualTo(150L);
        assertThat(response.rtmTeamId()).isEqualTo(12L);
        assertThat(response.rtmCanMatch()).isTrue();
        assertThat(response.bids().getFirst().teamId()).isEqualTo(11L);
        assertThat(response.teams().getFirst().spent()).isEqualTo(300);
        assertThat(response.teams().getFirst().remaining()).isEqualTo(700);
        assertThat(response.teams().getFirst().players()).isEqualTo(1);
        assertThat(response.players().getFirst().teamId()).isEqualTo(11L);
        assertThat(response.players().get(1).previousTeamId()).isEqualTo(12L);

        var overlay = overlays.toOverlay(board);
        assertThat(overlay.auctionName()).isEqualTo("IPL");
        assertThat(overlay.currentBid()).isEqualTo(100L);
        assertThat(overlay.leadingTeam().id()).isEqualTo(11L);
        assertThat(overlay.leadingTeam().maxPlayers()).isEqualTo(5);
        assertThat(overlay.rtm()).isNull();
        assertThat(overlay.player().details()).extracting("label").containsExactly("Age");
        assertThat(overlay.look().live()).isEqualTo(auction.getLayout().live());

        auction.setRtmStage(RtmStage.OFFER);
        assertThat(overlays.toOverlay(board).rtm().team().id()).isEqualTo(12L);

        current.sellTo(b, 100, true);
        assertThat(overlays.toOverlay(board).soldByRtm()).isTrue();
        assertThat(overlays.toOverlay(board).leadingTeam().id()).isEqualTo(12L);

        auction.setCurrentPlayer(null);
        auction.setStatus(LiveStatus.IDLE);
        var idle = overlays.toOverlay(new AuctionBoard(auction, List.of(a, b), List.of(), List.of(), List.of()));
        assertThat(idle.player()).isNull();
        assertThat(idle.currentBid()).isNull();
        assertThat(idle.leadingTeam()).isNull();
    }

    private static Tournaments tournament() {
        Tournaments tournament = new Tournaments();
        tournament.setId(3L);
        tournament.setName("Cup");
        tournament.setSlug("cup");
        tournament.setVenue("Main ground");
        return tournament;
    }

    private static Teams team() {
        Teams team = new Teams();
        team.setId(5L);
        team.setName("Lions");
        team.setSlug("lions");
        team.setBanner("team/lions.png");
        team.setSport(AvailableSports.FOOTBALL);
        return team;
    }

    private static TournamentTeams entry(Long id, Tournaments tournament) {
        TournamentTeams entry = new TournamentTeams();
        entry.setId(id);
        entry.setTournament(tournament);
        return entry;
    }

    private static AuctionTeam auctionTeam(Long id) {
        AuctionTeam team = new AuctionTeam();
        team.setId(id);
        return team;
    }

    private static AuctionPlayer auctionPlayer(Long id, String name) {
        AuctionPlayer player = new AuctionPlayer();
        player.setId(id);
        player.setName(name);
        player.setBasePrice(10);
        return player;
    }
}
