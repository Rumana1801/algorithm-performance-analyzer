import { spawn } from "child_process";
import { execSync } from "child_process";
import path from "path";
import fs from "fs";

const SORTERS_DIR = path.join(process.cwd(), "sorters");
const BIN_DIR = path.join(SORTERS_DIR, "bin");

export interface LanguageResult {
  language: string;
  status: "success" | "error";
  executionTimeMs: number | null;
  foundAtIndex?: number | null;
  error?: string;
}

export interface AlgorithmComparison {
  name: string;
  implementations: LanguageResult[];
  fastestLanguage: string | null;
}

export interface CompareResult {
  fileName: string;
  totalValues: number;
  algorithms: AlgorithmComparison[];
}

export interface SearchCompareResult {
  fileName: string;
  totalValues: number;
  targetValue: number;
  algorithms: AlgorithmComparison[];
}

function runProcess(command: string, args: string[], stdin: string, timeoutMs = 120000): Promise<string> {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args);
    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error(`Process timed out after ${timeoutMs / 1000}s`));
    }, timeoutMs);

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });
    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    proc.on("close", (code: number | null) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve(stdout.trim());
      } else {
        reject(new Error(stderr.trim() || `Process exited with code ${code}`));
      }
    });

    proc.on("error", (err: Error) => {
      clearTimeout(timer);
      reject(err);
    });

    proc.stdin.write(stdin);
    proc.stdin.end();
  });
}

async function runImpl(language: string, command: string, args: string[], stdin: string, parseIndex = false): Promise<LanguageResult> {
  try {
    const output = await runProcess(command, args, stdin);
    const parts = output.trim().split(/\s+/);
    const timeMs = parseFloat(parts[0]);
    if (isNaN(timeMs)) {
      return { language, status: "error", executionTimeMs: null, error: `Unexpected output: "${output}"` };
    }
    if (parseIndex && parts.length >= 2) {
      const foundAtIndex = parseInt(parts[1], 10);
      return { language, status: "success", executionTimeMs: timeMs, foundAtIndex: isNaN(foundAtIndex) ? null : foundAtIndex };
    }
    return { language, status: "success", executionTimeMs: timeMs };
  } catch (err) {
    return { language, status: "error", executionTimeMs: null, error: (err as Error).message };
  }
}

function doCompile(): void {
  if (!fs.existsSync(BIN_DIR)) {
    fs.mkdirSync(BIN_DIR, { recursive: true });
  }

  const compilations: Array<{ cmd: string; label: string }> = [
    {
      cmd: `g++ -O2 -o "${path.join(BIN_DIR, "quicksort_cpp")}" "${path.join(SORTERS_DIR, "quicksort.cpp")}"`,
      label: "quicksort.cpp",
    },
    {
      cmd: `g++ -O2 -o "${path.join(BIN_DIR, "mergesort_cpp")}" "${path.join(SORTERS_DIR, "mergesort.cpp")}"`,
      label: "mergesort.cpp",
    },
    {
      cmd: `rustc -C opt-level=2 -o "${path.join(BIN_DIR, "quicksort_rs")}" "${path.join(SORTERS_DIR, "quicksort.rs")}"`,
      label: "quicksort.rs",
    },
    {
      cmd: `rustc -C opt-level=2 -o "${path.join(BIN_DIR, "mergesort_rs")}" "${path.join(SORTERS_DIR, "mergesort.rs")}"`,
      label: "mergesort.rs",
    },
    {
      cmd: `g++ -O2 -o "${path.join(BIN_DIR, "bubblesort_cpp")}" "${path.join(SORTERS_DIR, "bubblesort.cpp")}"`,
      label: "bubblesort.cpp",
    },
    {
      cmd: `rustc -C opt-level=2 -o "${path.join(BIN_DIR, "bubblesort_rs")}" "${path.join(SORTERS_DIR, "bubblesort.rs")}"`,
      label: "bubblesort.rs",
    },
    {
      cmd: `g++ -O2 -o "${path.join(BIN_DIR, "linearsearch_cpp")}" "${path.join(SORTERS_DIR, "linearsearch.cpp")}"`,
      label: "linearsearch.cpp",
    },
    {
      cmd: `g++ -O2 -o "${path.join(BIN_DIR, "binarysearch_cpp")}" "${path.join(SORTERS_DIR, "binarysearch.cpp")}"`,
      label: "binarysearch.cpp",
    },
    {
      cmd: `rustc -C opt-level=2 -o "${path.join(BIN_DIR, "linearsearch_rs")}" "${path.join(SORTERS_DIR, "linearsearch.rs")}"`,
      label: "linearsearch.rs",
    },
    {
      cmd: `rustc -C opt-level=2 -o "${path.join(BIN_DIR, "binarysearch_rs")}" "${path.join(SORTERS_DIR, "binarysearch.rs")}"`,
      label: "binarysearch.rs",
    },
  ];

  for (const { cmd, label } of compilations) {
    try {
      execSync(cmd, { stdio: "pipe" });
      console.log(`Compiled ${label} successfully`);
    } catch (err) {
      console.error(`Failed to compile ${label}:`, (err as Error).message);
    }
  }
}

let compilationPromise: Promise<void> | null = null;

export function startCompilation(): Promise<void> {
  if (!compilationPromise) {
    compilationPromise = new Promise<void>((resolve) => {
      setImmediate(() => {
        doCompile();
        resolve();
      });
    });
  }
  return compilationPromise;
}

function getFastest(impls: LanguageResult[]): string | null {
  const successful = impls.filter((i) => i.status === "success" && i.executionTimeMs !== null);
  if (successful.length === 0) return null;
  return successful.reduce((a, b) => (a.executionTimeMs! < b.executionTimeMs! ? a : b)).language;
}

export async function runAllSorters(numbers: number[], fileName: string): Promise<CompareResult> {
  await startCompilation();

  const stdin = numbers.join("\n") + "\n";

  const [qsPython, msPython, bsPython, qsCpp, msCpp, bsCpp, qsRust, msRust, bsRust] = await Promise.all([
    runImpl("Python", "python3", [path.join(SORTERS_DIR, "quicksort.py")], stdin),
    runImpl("Python", "python3", [path.join(SORTERS_DIR, "mergesort.py")], stdin),
    runImpl("Python", "python3", [path.join(SORTERS_DIR, "bubblesort.py")], stdin),
    runImpl("C++", path.join(BIN_DIR, "quicksort_cpp"), [], stdin),
    runImpl("C++", path.join(BIN_DIR, "mergesort_cpp"), [], stdin),
    runImpl("C++", path.join(BIN_DIR, "bubblesort_cpp"), [], stdin),
    runImpl("Rust", path.join(BIN_DIR, "quicksort_rs"), [], stdin),
    runImpl("Rust", path.join(BIN_DIR, "mergesort_rs"), [], stdin),
    runImpl("Rust", path.join(BIN_DIR, "bubblesort_rs"), [], stdin),
  ]);

  const qsImpls = [qsPython, qsCpp, qsRust];
  const msImpls = [msPython, msCpp, msRust];
  const bubImpls = [bsPython, bsCpp, bsRust];

  return {
    fileName,
    totalValues: numbers.length,
    algorithms: [
      { name: "Quick Sort", implementations: qsImpls, fastestLanguage: getFastest(qsImpls) },
      { name: "Merge Sort", implementations: msImpls, fastestLanguage: getFastest(msImpls) },
      { name: "Bubble Sort", implementations: bubImpls, fastestLanguage: getFastest(bubImpls) },
    ],
  };
}

export async function runAllSearchers(numbers: number[], target: number, fileName: string): Promise<SearchCompareResult> {
  await startCompilation();

  const stdin = `TARGET:${target}\n${numbers.join("\n")}\n`;

  const [lsPython, bsPython, lsCpp, bsCpp, lsRust, bsRust] = await Promise.all([
    runImpl("Python", "python3", [path.join(SORTERS_DIR, "linearsearch.py")], stdin, true),
    runImpl("Python", "python3", [path.join(SORTERS_DIR, "binarysearch.py")], stdin, true),
    runImpl("C++", path.join(BIN_DIR, "linearsearch_cpp"), [], stdin, true),
    runImpl("C++", path.join(BIN_DIR, "binarysearch_cpp"), [], stdin, true),
    runImpl("Rust", path.join(BIN_DIR, "linearsearch_rs"), [], stdin, true),
    runImpl("Rust", path.join(BIN_DIR, "binarysearch_rs"), [], stdin, true),
  ]);

  const lsImpls = [lsPython, lsCpp, lsRust];
  const bsImpls = [bsPython, bsCpp, bsRust];

  return {
    fileName,
    totalValues: numbers.length,
    targetValue: target,
    algorithms: [
      { name: "Linear Search", implementations: lsImpls, fastestLanguage: getFastest(lsImpls) },
      { name: "Binary Search", implementations: bsImpls, fastestLanguage: getFastest(bsImpls) },
    ],
  };
}
