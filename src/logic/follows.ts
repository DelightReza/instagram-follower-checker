// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getUsernames = (data: any, key: string): string[] => {
  let usernames: string[] = [];

  if (Array.isArray(data)) {
    for (const item of data) {
      usernames = usernames.concat(getUsernames(item, key));
    }
  } else if (typeof data === 'object' && data !== null) {
    for (const objKey in data) {
      if (objKey === key) {
        usernames.push(data[objKey]);
      } else {
        usernames = usernames.concat(getUsernames(data[objKey], key));
      }
    }
  }

  return usernames;
}

// Instagram has used different keys for usernames across export formats.
// Try each candidate in order and return the first non-empty result.
const USERNAME_KEYS = ["value", "title"];

const RESERVED_INSTAGRAM_PATHS = new Set([
  "accounts",
  "explore",
  "reels",
  "reel",
  "stories",
  "direct",
  "p",
  "tv",
  "legal",
  "privacy",
  "safety",
  "about",
  "download",
  "developer",
  "directory",
  "lite",
  "terms",
  "help",
]);

const INSTAGRAM_PROFILE_HREF_RE =
  /^https?:\/\/(?:www\.)?instagram\.com\/(_u\/)?([A-Za-z0-9._]{1,30})\/?(?:[?#].*)?$/i;
const VALID_USERNAME_RE = /^[A-Za-z0-9._]{1,30}$/;
const ANCHOR_TAG_RE =
  /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi;

export const parseHtmlUsernames = (html: string): string[] => {
  const usernames: string[] = [];
  const seen = new Set<string>();

  ANCHOR_TAG_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ANCHOR_TAG_RE.exec(html)) !== null) {
    const href = (match[1] ?? match[2] ?? "").trim();
    const hrefMatch = INSTAGRAM_PROFILE_HREF_RE.exec(href);
    if (!hrefMatch) continue;

    const hasUserPrefix = Boolean(hrefMatch[1]);
    const urlUsername = hrefMatch[2];
    if (!hasUserPrefix && RESERVED_INSTAGRAM_PATHS.has(urlUsername.toLowerCase())) {
      continue;
    }

    const rawText = match[3].replace(/<[^>]*>/g, "").trim().replace(/^@/, "");
    const username = VALID_USERNAME_RE.test(rawText) ? rawText : urlUsername;

    if (username && !seen.has(username)) {
      seen.add(username);
      usernames.push(username);
    }
  }

  return usernames;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extractUsernames = (data: any): string[] => {
  if (typeof data === "string") {
    return parseHtmlUsernames(data);
  }
  if (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every((item) => typeof item === "string")
  ) {
    return data;
  }
  for (const key of USERNAME_KEYS) {
    const names = getUsernames(data, key).filter((n) => !!n && n.length > 0);
    if (names.length > 0) return names;
  }
  return [];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const compareFollows = (followers: any, following: any): string[] => {
  const followerSet = new Set(extractUsernames(followers));
  const followingNames = extractUsernames(following);
  return followingNames.filter((name) => !followerSet.has(name));
};