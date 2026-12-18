import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiX } from "react-icons/fi";

type Props = {
  data?: string[];
  onRemove?: (index: number) => void;
};

const copyText = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
};

function OutputBox({ data, onRemove }: Props) {
  const hasResults = data && data.length > 0;
  const [copiedUsername, setCopiedUsername] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async (username: string) => {
    try {
      await copyText(username);
      setCopiedUsername(username);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopiedUsername(null);
      }, 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="mt-6 w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900">
      {hasResults ? (
        <ul className="max-h-52 divide-y divide-neutral-800 overflow-y-auto">
          {data.map((username, i) => {
            const isCopied = copiedUsername === username;
            return (
              <li
                key={`${username}-${i}`}
                className="flex items-center transition-colors duration-150 hover:bg-neutral-800"
              >
                <a
                  href={`https://www.instagram.com/${username}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate px-4 py-1.5 text-left font-mono text-sm text-neutral-200"
                >
                  @{username}
                </a>
                <div className="mr-2 flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => void handleCopy(username)}
                    aria-label={`Copy ${username}`}
                    title={isCopied ? "Copied" : "Copy username"}
                    className={`rounded p-1 text-xs transition-colors ${
                      isCopied
                        ? "text-violet-400"
                        : "text-neutral-500 hover:bg-neutral-700 hover:text-neutral-200"
                    }`}
                  >
                    {isCopied ? <FiCheck /> : <FiCopy />}
                  </button>
                  {onRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(i)}
                      aria-label={`Remove ${username}`}
                      title="Remove from list"
                      className="rounded p-1 text-xs text-neutral-500 transition-colors hover:bg-neutral-700 hover:text-red-400"
                    >
                      <FiX />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex h-52 items-center justify-center">
          <p className="text-sm text-neutral-600">Results will appear here</p>
        </div>
      )}
    </div>
  );
}

export default OutputBox;
