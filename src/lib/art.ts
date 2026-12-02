/**
 * Painted artwork the teacher has added under public/art/. Everything here is optional: when an
 * entry is missing, the site draws the vector version from src/components/game/rpg-kit.tsx.
 *
 * To add a picture: put the file in public/art/ and write its path here. Nothing else changes.
 * Paths start with "/art/". Use PNG or WebP. Keep each file under about 300 kB.
 */
export interface ArtManifest {
  /** Round navigation icons, keyed by route ("/dashboard") or "signout". 256 x 256, square. */
  nav: Partial<Record<string, string>>;
  /** True when the nav pictures already include their own carved ring (as in the reference sheet). */
  navHasRing: boolean;
  /** Wide scenes for page banners, keyed by route. About 1600 x 600; the middle is always shown. */
  banners: Partial<Record<string, string>>;
  /** The wizard, cut out on a transparent background. About 800 x 800. */
  wizard: string | null;
  /** The mystery chest, closed and half open, cut out on a transparent background. */
  chest: { closed: string | null; open: string | null };
}

export const ART: ArtManifest = {
  nav: {
    // "/dashboard": "/art/nav/dashboard.png",
  },
  navHasRing: true,
  banners: {
    // "/shop": "/art/banners/shop.jpg",
  },
  wizard: null,
  chest: { closed: null, open: null },
};

/** The banner picture for a path, if the teacher has added one. */
export function bannerArt(pathname: string): string | null {
  for (const [prefix, src] of Object.entries(ART.banners)) {
    if (src && (pathname === prefix || pathname.startsWith(`${prefix}/`))) return src;
  }
  return null;
}
