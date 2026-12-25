import type { SiteProfile } from '@/lib/content/types';
import { sanitizeBareEmail, sanitizeUrl } from '@/lib/security/sanitize';

export interface ActiveContactLink {
  kind: 'github' | 'email' | 'linkedin' | 'resume';
  label: string;
  href: string;
  external: boolean;
}

export function getActiveContactLinks(
  profile: SiteProfile,
): ActiveContactLink[] {
  const links: ActiveContactLink[] = [];

  const safeGithub = sanitizeUrl(profile.githubUrl);
  if (safeGithub) {
    links.push({
      kind: 'github',
      label: 'GitHub',
      href: safeGithub,
      external: true,
    });
  }

  const bareEmail = sanitizeBareEmail(profile.email);
  if (bareEmail) {
    links.push({
      kind: 'email',
      label: 'Email',
      href: `mailto:${bareEmail}`,
      external: false,
    });
  }

  const safeLinkedin = sanitizeUrl(profile.linkedinUrl);
  if (safeLinkedin) {
    links.push({
      kind: 'linkedin',
      label: 'LinkedIn',
      href: safeLinkedin,
      external: true,
    });
  }

  const safeResume = sanitizeUrl(profile.resumeUrl);
  if (safeResume) {
    links.push({
      kind: 'resume',
      label: 'Resume PDF',
      href: safeResume,
      external: true,
    });
  }

  return links;
}

export function getSafeAvatarUrl(profile: SiteProfile): string | null {
  return sanitizeUrl(profile.avatarUrl);
}
