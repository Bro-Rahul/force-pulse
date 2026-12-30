package com.force.pulse.matches;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import com.force.pulse.matches.service.FixtureCommandService;
import com.force.pulse.matches.service.FixtureQueryService;
import com.force.pulse.matches.service.MatchCommandService;
import com.force.pulse.matches.service.MatchQueryService;

/** Routes, statuses and who gets past the controllers. The services are mocked, so nothing is read or saved. */
@SpringBootTest
class MatchEndpointsTests {

    private static final String FIXTURES = "/organize/tournaments/cup/fixtures";
    private static final String EMPTY_LEAGUE = "{\"stage\":\"LEAGUE\",\"fixtures\":[]}";

    @Autowired
    private WebApplicationContext context;
    @MockitoBean
    private FixtureCommandService fixtures;
    @MockitoBean
    private FixtureQueryService fixtureQueries;
    @MockitoBean
    private MatchCommandService matches;
    @MockitoBean
    private MatchQueryService matchQueries;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @AfterEach
    void signOut() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void everyoneCanRead() throws Exception {
        signIn(anonymous());
        expect(get("/tournaments/cup/fixtures"), 200);
        expect(get("/matches/1"), 200);
        verify(fixtureQueries).listFixtures("cup");
        verify(matchQueries).getMatch(1L);
    }

    @Test
    void changesAnswerWithTheirStatus() throws Exception {
        signIn(new TestingAuthenticationToken("someone", null, List.of()));
        expect(put(FIXTURES), EMPTY_LEAGUE, 200);
        expect(post(FIXTURES), "{\"name\":\"Final\"}", 201);
        expect(patch(FIXTURES + "/2"), "{\"name\":\"Final\"}", 204);
        expect(delete(FIXTURES + "/2"), 204);
        expect(post(FIXTURES + "/2/matches"), "{}", 201);
        expect(patch("/matches/1"), "{}", 200);
        expect(patch("/matches/1/time"), "{}", 200);
        expect(patch("/matches/1/status"), "{\"status\":\"LIVE\"}", 200);
        expect(delete("/matches/1"), 204);
        verify(fixtures).deleteFixture("cup", 2L);
        verify(matches).createMatch(any(), any(), any());
        verify(matches).deleteMatch(1L);
    }

    @Test
    void changesNeedASignedInUser() throws Exception {
        signIn(anonymous());
        expect(put(FIXTURES), EMPTY_LEAGUE, 403);
        expect(patch("/matches/1/status"), "{\"status\":\"LIVE\"}", 403);
        expect(delete("/matches/1"), 403);
    }

    private void expect(MockHttpServletRequestBuilder request, String body, int status) throws Exception {
        expect(request.contentType(MediaType.APPLICATION_JSON).content(body), status);
    }

    private void expect(MockHttpServletRequestBuilder request, int status) throws Exception {
        mvc.perform(request).andExpect(status().is(status));
    }

    private Authentication anonymous() {
        return new AnonymousAuthenticationToken("key", "anonymous", AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS"));
    }

    private void signIn(Authentication user) {
        SecurityContextHolder.getContext().setAuthentication(user);
    }
}
