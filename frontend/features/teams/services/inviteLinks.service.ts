/** What "Share" copies for a team's code. */
export const teamCodeMessage = (teamName: string, teamCode: string, link: string) =>
  `Join ${teamName} on Force Pulse using team code: ${teamCode}\n${link}`;

/** People paste either the invite code or the whole link that ends with it. */
export const inviteCodeIn = (text: string) => text.trim().split(/[?#]/)[0].split("/").filter(Boolean).at(-1) ?? "";

export const whatsAppHref = (teamName: string, link: string, phone = "") =>
  `https://wa.me/${phone && `91${phone}`}?text=${encodeURIComponent(`Join ${teamName} on Force Pulse: ${link}`)}`;

/** Opens the sender's own messages app with the invite written. "?&" is the form both Android and iPhone accept. */
export const smsHref = (teamName: string, playerName: string, link: string, phone: string) =>
  `sms:+91${phone}?&body=${encodeURIComponent(`Hi ${playerName}, join ${teamName} on Force Pulse: ${link}`)}`;
