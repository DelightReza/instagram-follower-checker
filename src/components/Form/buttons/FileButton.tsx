import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { FiUpload, FiCheck, FiX } from "react-icons/fi";
import { extractUsernames, parseHtmlUsernames } from "../../../logic/follows";

type Props = {
  type: "followers" | "following";
  label: string;
  setData: Dispatch<SetStateAction<unknown>>;
  resetSignal?: number;
};

const readFileText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve((event.target?.result as string) ?? "");
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });

const parseExportFile = (fileName: string, content: string): string[] => {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".json")) {
    return extractUsernames(JSON.parse(content));
  }
  if (lower.endsWith(".html") || lower.endsWith(".htm")) {
    if (!/<[a-z][\s\S]*>/i.test(content)) {
      throw new Error("Invalid HTML");
    }
    return parseHtmlUsernames(content);
  }
  try {
    return extractUsernames(JSON.parse(content));
  } catch {
    if (/<[a-z][\s\S]*>/i.test(content)) {
      return parseHtmlUsernames(content);
    }
    throw new Error("Invalid JSON or HTML");
  }
};

function FileButton({ type, label, setData, resetSignal }: Props) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (resetSignal && resetSignal > 0) {
      setFileName(null);
      setError(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }, [resetSignal]);

  const processFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    try {
      const parsedLists = await Promise.all(
        files.map(async (file) => {
          const text = await readFileText(file);
          return parseExportFile(file.name, text);
        }),
      );
      const merged = Array.from(new Set(parsedLists.flat()));
      setData(merged);
      setFileName(
        files.length === 1 ? files[0].name : `${files.length} files selected`,
      );
      setError(null);
    } catch {
      setData(undefined);
      setError("Invalid JSON or HTML file");
      setFileName(null);
    }
  };

  const clear = (e: React.MouseEvent) => {
    e.preventDefault();
    setFileName(null);
    setError(null);
    setData(undefined);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <div className="relative w-full">
        <label
          htmlFor={type}
          className={`flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 transition-colors duration-200 ${
            fileName
              ? "border-violet-400/60 bg-violet-400/5"
              : "border-neutral-700 hover:border-neutral-500 hover:bg-neutral-900"
          }`}
        >
          {fileName ? (
            <FiCheck className="text-xl text-violet-400" />
          ) : (
            <FiUpload className="text-xl text-neutral-500" />
          )}
          <span className="text-sm font-semibold text-neutral-200">{label}</span>
          <span
            className={`max-w-full truncate text-xs ${
              fileName ? "text-violet-400" : "text-neutral-500"
            }`}
          >
            {fileName ?? "Click to upload"}
          </span>
          <input
            ref={inputRef}
            id={type}
            type="file"
            multiple
            onClick={(e) => {
              e.currentTarget.value = "";
            }}
            onChange={processFile}
            className="sr-only"
          />
        </label>
        {fileName && (
          <button
            onClick={clear}
            className="absolute right-2 top-2 rounded-md p-0.5 text-neutral-500 transition-colors duration-150 hover:bg-neutral-700 hover:text-neutral-200"
            aria-label="Clear file"
          >
            <FiX className="text-sm" />
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default FileButton;
