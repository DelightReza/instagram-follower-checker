import { useState } from "react";
import FileButton from "./buttons/FileButton";
import CompareButton from "./buttons/CompareButton";
import OutputBox from "./OutputBox";
import DownloadButton from "./buttons/DownloadButton";
import { compareFollows } from "../../logic/follows";

const CACHE_KEY = "igfollowers_cached_diff";

const loadCachedDiff = (): string[] | undefined => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.every((item) => typeof item === "string")
    ) {
      return parsed;
    }
    return undefined;
  } catch {
    return undefined;
  }
};

function Form() {
  const [followers, setFollowers] = useState<unknown>();
  const [following, setFollowing] = useState<unknown>();
  const [error, setError] = useState<string>();
  const [diff, setDiff] = useState<string[] | undefined>(loadCachedDiff);
  const [resetSignal, setResetSignal] = useState(0);

  const compare = () => {
    if (followers === undefined || following === undefined) {
      setError("Please upload both files.");
    } else {
      try {
        const result = compareFollows(followers, following);
        setDiff(result);
        setError("");
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(result));
        } catch {
          // Ignore storage quota errors
        }
      } catch (e) {
        setDiff([]);
        setError(
          e instanceof Error
            ? "There was an error parsing the files. They may be formatted incorrectly."
            : "An unknown error occurred.",
        );
      }
    }
  };

  const clearAll = () => {
    setFollowers(undefined);
    setFollowing(undefined);
    setDiff(undefined);
    setError(undefined);
    setResetSignal((n) => n + 1);
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const removeAccount = (index: number) => {
    setDiff((prev) => {
      if (!prev) return prev;
      const next = prev.filter((_, i) => i !== index);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const download = () => {
    if (diff) {
      const data = new Blob([diff.join("\n")], { type: "text/plain" });
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "unfollows.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  const canClear =
    diff !== undefined ||
    followers !== undefined ||
    following !== undefined ||
    Boolean(error);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center">
      <div className="flex w-full gap-4">
        <FileButton
          type="followers"
          label="Followers"
          setData={setFollowers}
          resetSignal={resetSignal}
        />
        <FileButton
          type="following"
          label="Following"
          setData={setFollowing}
          resetSignal={resetSignal}
        />
      </div>
      <div className="mt-6 flex items-center gap-3">
        <CompareButton compFunc={compare} />
        {canClear && (
          <button
            type="button"
            onClick={clearAll}
            className="rounded-lg border border-neutral-700 px-5 py-2 text-sm font-medium text-neutral-300 transition-colors duration-200 hover:border-neutral-500 hover:text-white active:bg-neutral-800"
          >
            Clear
          </button>
        )}
      </div>
      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
      <OutputBox data={diff} onRemove={removeAccount} />
      {diff !== undefined && (
        <p className="mt-3 text-sm text-neutral-500">
          {diff.length === 0
            ? "No results"
            : `${diff.length} ${diff.length === 1 ? "account" : "accounts"} found`}
        </p>
      )}
      {diff && diff.length > 0 && <DownloadButton download={download} />}
    </div>
  );
}

export default Form;
