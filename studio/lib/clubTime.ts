const TIME_ZONE = "America/New_York";

// Options for datetime fields: editors always enter Boston time, wherever they are. Club time means timezone the club is in (boston)
export const CLUB_TIME = { displayTimeZone: TIME_ZONE, allowTimeZoneSwitch: false };

export function formatClubTime(date?: string) {
  if (!date) return "(no date)";
  return new Date(date).toLocaleString("en-US", {
    timeZone: TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  });
}
