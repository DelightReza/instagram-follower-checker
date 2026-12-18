import {
  getUsernames,
  extractUsernames,
  compareFollows,
  parseHtmlUsernames,
} from "./follows";
import empty_followers from "../data/json/empty_followers.json"
import empty_following from "../data/json/empty_following.json"
import followers from "../data/json/followers_1.json"
import following from "../data/json/following.json"

const followers_names = ["sushitrash", "thinkaboutzu", "88rising", "keshi", "jennierubyjane", "tenzofficial", "champagnepapi", "lalalalisa_m", "by__sana", "newjeans_official"]
const following_names = ["keshi", "illenium", "tenzofficial", "nfl", "brianimanuel", "champagnepapi", "thinkaboutzu", "faker", "nba", "_chaechae_1", "newjeans_official", "jaytatum0"]
const diff = ["illenium", "nfl", "brianimanuel", "faker", "nba", "_chaechae_1", "jaytatum0"];
const sorted_followers = followers_names.slice().sort();
const sorted_following = following_names.slice().sort();
const sorted_diff = diff.slice().sort();

const sampleFollowersHtml = `
<!DOCTYPE html>
<html>
  <body>
    <div class="_a6-p">
      <div><a target="_blank" href="https://www.instagram.com/keshi">keshi</a></div>
      <div><a target="_blank" href="https://www.instagram.com/m.by__sana">by__sana</a></div>
      <div><a href="https://help.instagram.com/12345">Help Center</a></div>
      <div><a href="https://www.instagram.com/explore/">Explore</a></div>
    </div>
  </body>
</html>
`;

const sampleFollowingHtml = `
<!DOCTYPE html>
<html>
  <body>
    <div class="_a6-p">
      <div><a target="_blank" href="https://www.instagram.com/_u/keshi">https://www.instagram.com/_u/keshi</a></div>
      <div><a target="_blank" href="https://www.instagram.com/_u/illenium/">illenium</a></div>
      <div><a target="_blank" href='https://instagram.com/_u/_chaechae_1?hl=en'>https://instagram.com/_u/_chaechae_1?hl=en</a></div>
    </div>
  </body>
</html>
`;

describe("follows logic", () => {
  describe("getUsernames", () => {
    it('should return an empty list if followers if empty', () => {
      expect(getUsernames(empty_followers, 'value')).toEqual([]);
    });
    it('should return an empty list if following if empty', () => {
      expect(getUsernames(empty_following, 'value')).toEqual([]);
    });
    it('should return an empty list the key isnt found', () => {
      expect(getUsernames(followers, 'key')).toEqual([]);
    });
    it('should return the follower usernames', () => {
      expect(getUsernames(followers, "value").sort()).toEqual(sorted_followers);
    });
    it('should return the following usernames', () => {
      expect(getUsernames(following, "title").filter((t: string) => t.length > 0).sort()).toEqual(sorted_following);
    });
  });
  describe("extractUsernames", () => {
    it('should return an empty list for empty followers', () => {
      expect(extractUsernames(empty_followers)).toEqual([]);
    });
    it('should return an empty list for empty following', () => {
      expect(extractUsernames(empty_following)).toEqual([]);
    });
    it('should extract follower usernames from value fields', () => {
      expect(extractUsernames(followers).sort()).toEqual(sorted_followers);
    });
    it('should extract following usernames from title fields', () => {
      expect(extractUsernames(following).sort()).toEqual(sorted_following);
    });
    it('should extract usernames from HTML strings', () => {
      expect(extractUsernames(sampleFollowersHtml)).toEqual(["keshi", "by__sana"]);
      expect(extractUsernames(sampleFollowingHtml)).toEqual(["keshi", "illenium", "_chaechae_1"]);
    });
  });
  describe("parseHtmlUsernames", () => {
    it('should return an empty list for HTML without profile links', () => {
      expect(parseHtmlUsernames("<html><body><p>Empty</p></body></html>")).toEqual([]);
    });
    it('should deduplicate repeated profile links', () => {
      const html = `
        <a href="https://www.instagram.com/keshi">keshi</a>
        <a href="https://www.instagram.com/_u/keshi">https://www.instagram.com/_u/keshi</a>
      `;
      expect(parseHtmlUsernames(html)).toEqual(["keshi"]);
    });
  });
  describe("compareFollows", () => {
    it('should return an empty list if both jsons are empty', () => {
      expect(compareFollows(empty_followers, empty_following)).toEqual([]);
    });
    it('should return an empty list if only the following is empty', () => {
      expect(compareFollows(followers, empty_following)).toEqual([]);
    })
    it('should return all following if only the followers is empty', () => {
      expect(compareFollows(empty_followers, following).sort()).toEqual(sorted_following);
    });
    it('should return the difference between followers and following', () => {
      expect(compareFollows(followers, following).sort()).toEqual(sorted_diff);
    });
    it('should compare HTML followers and HTML following exports', () => {
      expect(compareFollows(sampleFollowersHtml, sampleFollowingHtml)).toEqual([
        "illenium",
        "_chaechae_1",
      ]);
    });
  });
});