import React, { useState } from "react";
import { motion } from "framer-motion";
import { Download, Shuffle, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber, cn } from "@/lib/utils";

export function GeneralTools() {
  const [nInput, setNInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<{ count: number; blob: Blob } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const validate = (value: string): string | null => {
    if (value.trim() === "") return "Please enter a value for N.";
    if (value.includes(".")) return "N must be a whole number — no decimals.";
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) return "N must be a valid whole number.";
    if (num < 100) return "N must be at least 100.";
    if (num > 1_000_000) return "N cannot exceed 1,000,000.";
    return null;
  };

  const handleGenerate = () => {
    const err = validate(nInput);
    if (err) {
      setError(err);
      return;
    }
    const n = parseInt(nInput, 10);
    setIsGenerating(true);
    setError(null);
    setGenerated(null);

    setTimeout(() => {
      const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 1_000_000) + 1);
      const blob = new Blob([nums.join("\n")], { type: "text/plain" });
      setGenerated({ count: n, blob });
      setIsGenerating(false);
    }, 0);
  };

  const buildFilename = (n: number): string => {
    if (n >= 1_000_000) return `data_${n / 1_000_000}m.txt`;
    if (n >= 1_000) return `data_${n / 1_000}k.txt`;
    return `data_${n}.txt`;
  };

  const handleDownload = () => {
    if (!generated) return;
    const url = URL.createObjectURL(generated.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = buildFilename(generated.count);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setGenerated(null);
    setNInput("");
    setError(null);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl mx-auto text-center mb-10"
      >
        <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-foreground tracking-tight mb-4">
          General <span className="text-violet-600">Tools</span>
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Utility tools to help you generate and prepare data for algorithm testing.
        </p>
      </motion.div>

      <div className="w-full max-w-2xl mx-auto space-y-5">
        {/* Generator card */}
        <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
              <Shuffle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Random Number Generator</h3>
              <p className="text-sm text-muted-foreground">
                Generate N random integers and download as a <span className="font-mono">.txt</span> file
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-foreground">
              How many numbers?{" "}
              <span className="text-muted-foreground font-normal">(100 – 1,000,000)</span>
            </label>
            <input
              type="number"
              value={nInput}
              onChange={(e) => {
                setNInput(e.target.value);
                setError(null);
                setGenerated(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
              placeholder="e.g. 10000"
              min={100}
              max={1000000}
              step={1}
              className={cn(
                "w-full font-mono text-lg px-4 py-3 rounded-xl border bg-secondary/30 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-400 transition-all",
                error ? "border-destructive ring-1 ring-destructive" : "border-border"
              )}
            />
            {error && (
              <p className="text-sm text-destructive font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Random integers in the range 1 – 1,000,000, one per line. Compatible with the Sorting and Searching tabs.
            </p>
          </div>

          <Button
            size="lg"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="w-full rounded-full bg-violet-600 hover:bg-violet-700 text-white font-semibold text-base"
          >
            {isGenerating ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <Shuffle className="w-5 h-5 mr-2" />
                Generate Numbers
              </>
            )}
          </Button>
        </div>

        {/* Result card */}
        {generated && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border rounded-2xl p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-violet-600 shrink-0" />
              <p className="font-semibold text-foreground">
                {formatNumber(generated.count)} numbers ready to download
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                size="lg"
                onClick={handleDownload}
                className="flex-1 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-semibold"
              >
                <Download className="w-5 h-5 mr-2" />
                Download {buildFilename(generated.count)}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleReset}
                className="rounded-full px-6"
              >
                Reset
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
