import React from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Clock,
  CheckCircle2,
  Hash,
  AlertCircle,
  Zap,
  Search,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber, cn } from "@/lib/utils";

interface LanguageResult {
  language: string;
  status: "success" | "error";
  executionTimeMs: number | null;
  foundAtIndex?: number | null;
  error?: string;
}

interface AlgorithmComparison {
  name: string;
  implementations: LanguageResult[];
  fastestLanguage: string | null;
}

interface SearchResult {
  fileName: string;
  totalValues: number;
  targetValue: number;
  algorithms: AlgorithmComparison[];
}

interface SearchPanelProps {
  data: SearchResult;
  onReset: () => void;
}

const LANGUAGE_STYLES: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  Python: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-200 dark:border-blue-800",
    dot: "bg-blue-500",
  },
  "C++": {
    bg: "bg-violet-50 dark:bg-violet-950/30",
    text: "text-violet-700 dark:text-violet-300",
    border: "border-violet-200 dark:border-violet-800",
    dot: "bg-violet-500",
  },
  Rust: {
    bg: "bg-orange-50 dark:bg-orange-950/30",
    text: "text-orange-700 dark:text-orange-300",
    border: "border-orange-200 dark:border-orange-800",
    dot: "bg-orange-500",
  },
};

function formatMs(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 1) return `${(ms * 1000).toFixed(0)} µs`;
  if (ms < 1000) return `${ms.toFixed(2)} ms`;
  return `${(ms / 1000).toFixed(3)} s`;
}

function findOverallFastest(algorithms: AlgorithmComparison[]): {
  algorithm: string;
  language: string;
  executionTimeMs: number;
} | null {
  let best: { algorithm: string; language: string; executionTimeMs: number } | null = null;
  for (const algo of algorithms) {
    for (const impl of algo.implementations) {
      if (impl.status === "success" && impl.executionTimeMs !== null) {
        if (!best || impl.executionTimeMs < best.executionTimeMs) {
          best = { algorithm: algo.name, language: impl.language, executionTimeMs: impl.executionTimeMs };
        }
      }
    }
  }
  return best;
}

function LanguageCard({ impl, isFastest }: { impl: LanguageResult; isFastest: boolean }) {
  const styles = LANGUAGE_STYLES[impl.language] ?? {
    bg: "bg-secondary/40",
    text: "text-foreground",
    border: "border-border",
    dot: "bg-muted-foreground",
  };

  return (
    <div
      className={cn(
        "relative flex flex-col items-center rounded-2xl border-2 p-5 transition-all",
        isFastest
          ? "border-primary shadow-lg shadow-primary/10 bg-primary/5"
          : `${styles.border} ${styles.bg}`
      )}
    >
      {isFastest && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center gap-1 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm whitespace-nowrap">
            <Trophy className="w-3 h-3" />
            FASTEST
          </span>
        </div>
      )}

      <div className="flex items-center gap-2 mb-3 mt-1">
        <span className={cn("w-2.5 h-2.5 rounded-full", styles.dot)} />
        <span className={cn("font-bold text-sm tracking-wide", isFastest ? "text-primary" : styles.text)}>
          {impl.language}
        </span>
      </div>

      {impl.status === "success" && impl.executionTimeMs !== null ? (
        <div className="flex flex-col items-center gap-1.5">
          <span className={cn("text-2xl font-display font-extrabold tabular-nums", isFastest ? "text-primary" : "text-foreground")}>
            {formatMs(impl.executionTimeMs)}
          </span>
          {impl.foundAtIndex !== undefined && impl.foundAtIndex !== null && (
            <span className={cn(
              "text-xs font-medium px-2 py-0.5 rounded-full",
              impl.foundAtIndex === -1
                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
            )}>
              {impl.foundAtIndex === -1 ? "Not found" : `Index ${impl.foundAtIndex}`}
            </span>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1 text-center">
          <AlertCircle className="w-5 h-5 text-destructive" />
          <span className="text-xs text-destructive font-medium">Failed</span>
          {impl.error && (
            <span className="text-xs text-muted-foreground mt-1 max-w-[120px] truncate" title={impl.error}>
              {impl.error.slice(0, 40)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function AlgorithmSection({ algo }: { algo: AlgorithmComparison }) {
  const successful = algo.implementations.filter((i) => i.status === "success" && i.executionTimeMs !== null);

  let slowestTime: number | null = null;
  let fastestTime: number | null = null;
  if (successful.length > 0) {
    fastestTime = Math.min(...successful.map((i) => i.executionTimeMs!));
    slowestTime = Math.max(...successful.map((i) => i.executionTimeMs!));
  }

  const icon = algo.name === "Linear Search" ? (
    <Search className="w-5 h-5 text-primary" />
  ) : (
    <Target className="w-5 h-5 text-primary" />
  );

  return (
    <Card className="border-border shadow-sm overflow-hidden">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          {icon}
          {algo.name}
          {algo.fastestLanguage && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              — {algo.fastestLanguage} wins
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-8 pb-6">
        <div className="grid grid-cols-3 gap-4">
          {algo.implementations.map((impl) => (
            <LanguageCard
              key={impl.language}
              impl={impl}
              isFastest={impl.language === algo.fastestLanguage && impl.status === "success"}
            />
          ))}
        </div>

        {slowestTime !== null && fastestTime !== null && slowestTime !== fastestTime && (
          <div className="mt-5 pt-4 border-t border-border/50">
            <div className="flex flex-col gap-2">
              {algo.implementations
                .filter((i) => i.status === "success" && i.executionTimeMs !== null)
                .sort((a, b) => a.executionTimeMs! - b.executionTimeMs!)
                .map((impl, idx) => {
                  const pct = slowestTime! > 0 ? (impl.executionTimeMs! / slowestTime!) * 100 : 0;
                  const styles = LANGUAGE_STYLES[impl.language];
                  return (
                    <div key={impl.language} className="flex items-center gap-3">
                      <span className="text-xs font-medium text-muted-foreground w-14 shrink-0">{impl.language}</span>
                      <div className="flex-1 bg-muted/40 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ delay: 0.3 + idx * 0.1, duration: 0.6, ease: "easeOut" }}
                          className={cn("h-full rounded-full", impl.language === algo.fastestLanguage ? "bg-primary" : styles?.dot ?? "bg-muted-foreground")}
                        />
                      </div>
                      <span className="text-xs font-mono text-muted-foreground w-20 text-right shrink-0">
                        {formatMs(impl.executionTimeMs)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function SearchPanel({ data, onReset }: SearchPanelProps) {
  const overall = findOverallFastest(data.algorithms);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.12 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      {/* Summary Banner */}
      <motion.div
        variants={item}
        className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 text-white shadow-xl shadow-emerald-600/20 relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-white/80">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium tracking-wide uppercase text-sm">Search Complete</span>
            </div>
            <h2 className="text-3xl font-display font-bold">
              {overall ? (
                <>
                  {overall.language}{" "}
                  <span className="text-white/80 font-normal text-2xl">{overall.algorithm}</span>
                  {" "}was fastest
                </>
              ) : (
                "Search Complete"
              )}
            </h2>
            <p className="mt-2 text-white/90 max-w-xl">
              Searched{" "}
              <span className="font-bold">{formatNumber(data.totalValues)}</span> values for{" "}
              <span className="font-mono text-sm bg-black/20 px-2 py-0.5 rounded">
                {data.targetValue}
              </span>{" "}
              in <span className="font-mono text-sm bg-black/20 px-2 py-0.5 rounded">{data.fileName}</span>.
            </p>
          </div>
          <button
            onClick={onReset}
            className="bg-white text-emerald-700 px-6 py-3 rounded-full font-semibold hover:bg-opacity-90 transition-all shadow-md shrink-0 w-full md:w-auto text-center"
          >
            Run Another Search
          </button>
        </div>
      </motion.div>

      {/* Stats Strip */}
      <motion.div variants={item}>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-3 bg-secondary/60 rounded-xl px-5 py-3">
            <Hash className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Values Searched
              </p>
              <p className="text-xl font-bold text-foreground">{formatNumber(data.totalValues)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-secondary/60 rounded-xl px-5 py-3">
            <Search className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Target Value
              </p>
              <p className="text-xl font-bold text-foreground font-mono">{data.targetValue}</p>
            </div>
          </div>
          {overall && (
            <div className="flex items-center gap-3 bg-secondary/60 rounded-xl px-5 py-3">
              <Zap className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  Overall Fastest
                </p>
                <p className="text-xl font-bold text-foreground">
                  {overall.language} — {formatMs(overall.executionTimeMs)}
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Algorithm Sections */}
      {data.algorithms.map((algo) => (
        <motion.div key={algo.name} variants={item}>
          <AlgorithmSection algo={algo} />
        </motion.div>
      ))}

      {/* Summary Table */}
      <motion.div variants={item}>
        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Trophy className="w-5 h-5 text-emerald-600" />
              Full Results Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/10">
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground">Algorithm</th>
                  <th className="text-right px-6 py-3 font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1 justify-end">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                      Python
                    </span>
                  </th>
                  <th className="text-right px-6 py-3 font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1 justify-end">
                      <span className="w-2.5 h-2.5 rounded-full bg-violet-500 inline-block" />
                      C++
                    </span>
                  </th>
                  <th className="text-right px-6 py-3 font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1 justify-end">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
                      Rust
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.algorithms.map((algo) => {
                  const byLang = Object.fromEntries(algo.implementations.map((i) => [i.language, i]));
                  return (
                    <tr key={algo.name} className="border-b last:border-0 hover:bg-muted/5 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground">{algo.name}</td>
                      {["Python", "C++", "Rust"].map((lang) => {
                        const impl = byLang[lang];
                        const isFastest = lang === algo.fastestLanguage && impl?.status === "success";
                        return (
                          <td key={lang} className="px-6 py-4 text-right">
                            {impl?.status === "success" && impl.executionTimeMs !== null ? (
                              <span className={cn("font-mono font-bold", isFastest ? "text-emerald-600" : "text-foreground")}>
                                {formatMs(impl.executionTimeMs)}
                                {isFastest && (
                                  <Trophy className="w-3 h-3 inline-block ml-1.5 text-emerald-600" />
                                )}
                              </span>
                            ) : (
                              <span className="text-destructive/70 text-xs font-medium">Error</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
