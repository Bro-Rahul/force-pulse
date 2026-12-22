import { CircleDot, Feather, Goal, Trophy, type LucideIcon } from "lucide-react";
import { images } from "./images";
import type { Team, TeamSport } from "@/types/teams/TeamTypes";

/**
 * Placeholder data for the Teams screens (Stitch "Create & My Teams" and "Team Profile, Roster & Player Meta").
 * There is no teams API yet: replace these with backend calls when it exists.
 */

/** The signed-in user in the mock data. */
export const CURRENT_PLAYER_ID = "aarav";

export const TEAM_SPORTS: readonly TeamSport[] = ["Cricket", "Football", "Badminton", "Pickleball"];

/** Options for a new team's primary sport. */
export const TEAM_PRIMARY_SPORTS = [...TEAM_SPORTS, "Multi-sport club"] as const;

export const TEAM_SPORT_ICONS: Record<TeamSport, LucideIcon> = {
  Cricket: Trophy,
  Football: Goal,
  Badminton: Feather,
  Pickleball: CircleDot,
};

export const MOCK_TEAMS: Team[] = [
  {
    id: "mumbai-strikers-club",
    name: "Mumbai Strikers Club",
    city: "Mumbai · Shivaji Park",
    sportsLabel: "Multi-sport (Cricket, Football, Badminton)",
    bio: "Competitive multi-sport club squad competing in Mumbai T20 Cup, 7v7 Turf Leagues, and weekend badminton opens.",
    banner: images.teamBanners.mumbaiStrikers,
    adminId: "aarav",
    players: [
      { id: "aarav", name: "Aarav Deshmukh", handle: "@aarav.d", sport: "Cricket" },
      { id: "rohan", name: "Rohan Kulkarni", handle: "@rohan.k", sport: "Football" },
      { id: "vikram", name: "Vikram Nair", handle: "@vikram.n", sport: "Cricket" },
      { id: "meera", name: "Meera Patil", handle: "@meera.p", sport: "Badminton" },
      { id: "siddharth", name: "Siddharth Joshi", handle: "@siddharth.j", sport: "Football" },
      { id: "ananya", name: "Ananya Menon", handle: "@ananya.m", sport: "Cricket" },
    ],
    roles: [
      {
        id: "r1",
        playerId: "aarav",
        sport: "Cricket",
        standing: "Captain · Opening batter",
        details: "Right-hand top-order batter; leads toss and powerplay field placements.",
        jersey: "18",
      },
      {
        id: "r2",
        playerId: "rohan",
        sport: "Football",
        standing: "Goalkeeper · Vice-captain",
        details: "First-choice shot-stopper for 7v7 and 11v11 fixtures; organises the set-piece wall.",
        jersey: "01",
      },
      {
        id: "r3",
        playerId: "vikram",
        sport: "Cricket",
        standing: "Wicketkeeper · Middle order",
        details: "Primary keeper behind the stumps and finisher in overs 15–20.",
        jersey: "07",
      },
      {
        id: "r4",
        playerId: "meera",
        sport: "Badminton",
        standing: "Singles seed #1 · Mixed doubles",
        details: "Left-handed net-play specialist; represents the club in inter-city badminton ties.",
        jersey: "04",
      },
      {
        id: "r5",
        playerId: "siddharth",
        sport: "Football",
        standing: "Centre midfielder · Playmaker",
        details: "Takes corners and free kicks; controls tempo in 7v7 turf matches.",
        jersey: "10",
      },
      {
        id: "r6",
        playerId: "ananya",
        sport: "Cricket",
        standing: "All-rounder · Death bowler",
        details: "Right-arm pace bowler for powerplay and death overs; bats at #5.",
        jersey: "24",
      },
      {
        id: "r7",
        playerId: "rohan",
        sport: "Pickleball",
        standing: "Mixed doubles · Right court",
        details: "Third-shot drop specialist for weekend pickleball ladders.",
        jersey: "01",
      },
    ],
  },
  {
    id: "powai-dynamos-7s",
    name: "Powai Dynamos 7s",
    city: "Powai, Mumbai",
    sportsLabel: "Football",
    bio: "Weekend 7v7 and 11v11 turf football squad with rotating reserves and a dedicated goalkeeper pool.",
    banner: images.teamBanners.powaiDynamos,
    adminId: "aarav",
    players: [
      { id: "aarav", name: "Aarav Deshmukh", handle: "@aarav.d", sport: "Football" },
      { id: "kabir", name: "Kabir Sharma", handle: "@kabir.s", sport: "Football" },
      { id: "ishaan", name: "Ishaan Rao", handle: "@ishaan.r", sport: "Football" },
      { id: "dev", name: "Dev Malhotra", handle: "@dev.m", sport: "Football" },
    ],
    roles: [
      {
        id: "r1",
        playerId: "aarav",
        sport: "Football",
        standing: "Goalkeeper",
        details: "Starts in goal for 7v7 fixtures; rotates with the reserve keeper in 11v11.",
        jersey: "01",
      },
      {
        id: "r2",
        playerId: "kabir",
        sport: "Football",
        standing: "Striker · Captain",
        details: "Leads the line and takes penalties.",
        jersey: "09",
      },
      {
        id: "r3",
        playerId: "ishaan",
        sport: "Football",
        standing: "Centre back",
        details: "Organises the back line; strong in the air at set pieces.",
        jersey: "05",
      },
    ],
  },
  {
    id: "worli-aces-collective",
    name: "Worli Aces Collective",
    city: "Worli, Mumbai",
    sportsLabel: "Badminton & Pickleball",
    bio: "Racquet sports collective for inter-club doubles and mixed pickleball events.",
    banner: images.teamBanners.worliAces,
    adminId: "rohan",
    players: [
      { id: "rohan", name: "Rohan Kulkarni", handle: "@rohan.k", sport: "Pickleball" },
      { id: "aarav", name: "Aarav Deshmukh", handle: "@aarav.d", sport: "Badminton" },
      { id: "meera", name: "Meera Patil", handle: "@meera.p", sport: "Badminton" },
      { id: "tara", name: "Tara Iyer", handle: "@tara.i", sport: "Pickleball" },
    ],
    roles: [
      {
        id: "r1",
        playerId: "aarav",
        sport: "Badminton",
        standing: "Doubles seed #2",
        details: "Back-court smasher in men's and mixed doubles.",
        jersey: "11",
      },
      {
        id: "r2",
        playerId: "rohan",
        sport: "Pickleball",
        standing: "Mixed doubles · Right court",
        details: "Third-shot drop specialist for weekend pickleball ladders.",
        jersey: "01",
      },
      {
        id: "r3",
        playerId: "meera",
        sport: "Badminton",
        standing: "Singles seed #1",
        details: "Left-handed net-play specialist.",
        jersey: "04",
      },
    ],
  },
];

export const getMockTeam = (teamId: string) => MOCK_TEAMS.find((team) => team.id === teamId);
