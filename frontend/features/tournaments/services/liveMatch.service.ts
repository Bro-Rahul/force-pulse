import type { LiveMessageType, MatchEventType, MatchType } from "@/features/tournaments/types/MatchApiTypes";

/** A match with its events, oldest first. */
export type LiveMatchType = { match: MatchType; events: MatchEventType[] };

/** The match after these messages. Getting one twice changes nothing. */
export const applyLiveMessages = (current: LiveMatchType, messages: LiveMessageType[]) =>
  messages.reduce(({ match, events }, message): LiveMatchType => {
    switch (message.type) {
      case "RESET":
        return { match: message.match, events: [] };
      case "EVENT": {
        const others = events.filter(({ sequenceNumber }) => sequenceNumber !== message.event.sequenceNumber);
        return {
          match: message.match ?? match,
          events: [...others, message.event].sort((a, b) => a.sequenceNumber - b.sequenceNumber),
        };
      }
      case "UNDO":
        return {
          match: message.match,
          events: events.filter(({ sequenceNumber }) => sequenceNumber !== message.undoneSequence),
        };
      case "STATUS":
        return { match: message.match, events };
    }
  }, current);
