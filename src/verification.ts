// Reassess trust at each build, even when the original review flag is still set.
export function recentlyVerified(data: { verified: boolean; lastVerified: Date }) {
  const age = Date.now() - data.lastVerified.getTime();
  return data.verified && age >= 0 && age <= 90 * 86400000;
}
