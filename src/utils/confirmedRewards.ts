// A successful local test only qualifies for a claim. Even queued claims
// must wait for the active user's profile before displaying earned XP.
export function confirmedRewards(
  profile: { id: string; claimedRewards?: string[] },
  uid: string | null,
): ReadonlySet<string> {
  return new Set(uid && profile.id !== uid ? [] : profile.claimedRewards ?? []);
}
