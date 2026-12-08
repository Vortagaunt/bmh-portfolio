/** Bronx's Instagram, and the posts that show work from this site.
 *  Add a post: copy the code from its URL (instagram.com/p/<code>/) and pass
 *  it through igPost() wherever that work appears. */
export const INSTAGRAM_HANDLE = "bronxhanratty";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

export const igPost = (code: string) => `https://www.instagram.com/p/${code}/`;

/** Posts matched to works on the site. */
export const IG_POSTS = {
  /** "Remembering 9/11 25 Years Later. Watch 8:46 AM on bronxhanratty.me" — Sep 11, 2026 */
  am846: igPost("DdKyRk7jPrL"),
  /** "some band designs i made :P" — Mustang Spotlight band posters, Oct 11, 2026 */
  bandSpotlights: igPost("DeXnkAQGI7a"),
  /** "let's go over this one more time..." — FFCC Outdoor 2026 recap, Nov 25, 2026 */
  ffccRecap: igPost("DgLMfQMqaUG"),
} as const;
