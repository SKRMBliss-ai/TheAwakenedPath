/** A friend's invite, held on this device until it is answered. Kept tiny: the main app imports it. */
const INVITE = 'mg-friend-invite';
/** Kept aside as soon as the link is opened, so signing in doesn't lose it. */
export function stashInvite(): void {
  const invite = new URLSearchParams(location.search).get('friend');
  if (invite) try { localStorage.setItem(INVITE, invite); } catch { /* private browsing */ }
}
export function pendingInvite(): { uid: string; code: string } | null {
  let raw: string | null = null;
  try { raw = localStorage.getItem(INVITE); } catch { return null; }
  const m = /^([A-Za-z0-9_-]{1,128})\.([A-Za-z0-9]{16,64})$/.exec(raw ?? '');
  return m ? { uid: m[1], code: m[2] } : null;
}
export const dropInvite = (): void => { try { localStorage.removeItem(INVITE); } catch { /* nothing kept */ } };
