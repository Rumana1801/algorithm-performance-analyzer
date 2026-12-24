import React, { useState } from "react";
import { Layout } from "@/components/layout";
import { FileUpload } from "@/components/file-upload";
import { ResultsPanel } from "@/components/results-panel";
import { SearchPanel } from "@/components/search-panel";
import { GeneralTools } from "@/components/general-tools";
import { useRunSort, useRunSearch } from "@workspace/api-client-react";
import { AlertCircle, BarChart2, Search, UploadCloud, PlayCircle, X, Wrench } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Tab = "sort" | "search" | "tools";

function buildErrorMessage(rawError: string): string {
  if (!rawError) return "An unexpected error occurred. Please try again.";
  if (rawError.toLowerCase().includes("empty"))
    return "The file appears to be empty. Please upload a file that contains at least one number.";
  if (rawError.toLowerCase().includes("non-numeric"))
    return rawError + " Make sure every value in the file is a plain number (e.g. 42, -7, 3.14).";
  if (rawError.toLowerCase().includes("only .txt") || rawError.toLowerCase().includes("only .csv"))
    return "Unsupported file type. Please upload a .txt or .csv file containing numeric values.";
  if (rawError.toLowerCase().includes("file too large") || rawError.toLowerCase().includes("limit"))
    return "The file is too large (maximum 10 MB). Please upload a smaller file.";
  if (rawError.toLowerCase().includes("target value is required"))
    return "Please enter the target value you want to search for.";
  if (rawError.toLowerCase().includes("not a valid number"))
    return rawError;
  return rawError;
}

function SearchForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (file: File, target: number) => void;
  isLoading: boolean;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetInput, setTargetInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [targetError, setTargetError] = useState<string | null>(null);

  const validateAndSetFile = (file: File) => {
    setFileError(null);
    const name = file.name.toLowerCase();
    if (!name.endsWith(".txt") && !name.endsWith(".csv")) {
      setFileError("Unsupported file type. Please upload a .txt or .csv file containing numeric values.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFileError("File is too large. Maximum size is 10 MB.");
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    let valid = true;
    if (!selectedFile) {
      setFileError("Please upload a dataset file.");
      valid = false;
    }
    const targetNum = Number(targetInput.trim());
    if (targetInput.trim() === "" || isNaN(targetNum)) {
      setTargetError("Please enter a valid numeric target value.");
      valid = false;
    } else {
      setTargetError(null);
    }
    if (!valid || !selectedFile) return;
    onSubmit(selectedFile, targetNum);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-5">
      {/* File drop zone */}
      {!selectedFile ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={handleDrop}
          className={cn(
            "relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-200 ease-in-out bg-white/50 backdrop-blur-sm",
            isDragging ? "border-emerald-500 bg-emerald-50/50 scale-[1.02]" : "border-border hover:border-emerald-400/50 hover:bg-gray-50/50",
            fileError ? "border-destructive/50 bg-destructive/5" : ""
          )}
        >
          <input
            type="file"
            accept=".txt,.csv"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none">
            <div className={cn(
              "w-20 h-20 rounded-full flex items-center justify-center transition-colors",
              isDragging ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25" : "bg-secondary text-secondary-foreground"
            )}>
              <UploadCloud className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-display font-semibold text-foreground">Upload your dataset</h3>
              <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                Drag and drop a{" "}
                <span className="font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">.txt</span>
                {" "}or{" "}
                <span className="font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">.csv</span>
                {" "}file with numeric values — one per line or comma-separated.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="font-semibold text-foreground truncate">{selectedFile.name}</p>
            <p className="text-sm text-muted-foreground">{(selectedFile.size / 1024).toFixed(2)} KB</p>
          </div>
          <button
            onClick={() => { setSelectedFile(null); setFileError(null); }}
            disabled={isLoading}
            className="text-muted-foreground hover:text-destructive transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {fileError && (
        <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-4 rounded-xl">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{fileError}</p>
        </div>
      )}

      {/* Target value input */}
      <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-2">
        <label className="block text-sm font-semibold text-foreground">
          Target Value to Search For
        </label>
        <input
          type="number"
          value={targetInput}
          onChange={(e) => { setTargetInput(e.target.value); setTargetError(null); }}
          placeholder="e.g. 42, 3.14, -7"
          disabled={isLoading}
          className={cn(
            "w-full font-mono text-lg px-4 py-3 rounded-xl border bg-secondary/30 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 transition-all",
            targetError ? "border-destructive ring-1 ring-destructive" : "border-border"
          )}
        />
        {targetError && (
          <p className="text-sm text-destructive font-medium flex items-center gap-1">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {targetError}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Enter any numeric value — Linear Search scans sequentially, Binary Search uses divide-and-conquer on a sorted copy.
        </p>
      </div>

      {/* Run button */}
      <Button
        size="lg"
        disabled={isLoading}
        onClick={handleSubmit}
        className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Running Search...
          </>
        ) : (
          <>
            <PlayCircle className="w-5 h-5 mr-2" />
            Run Search
          </>
        )}
      </Button>
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("sort");

  // Sort state
  const [sortResult, setSortResult] = useState<any>(null);
  const { mutate: runSort, isPending: isSortPending, error: sortError, reset: resetSort } = useRunSort({
    mutation: { onSuccess: (data) => setSortResult(data) }
  });

  // Search state
  const [searchResult, setSearchResult] = useState<any>(null);
  const { mutate: runSearch, isPending: isSearchPending, error: searchError, reset: resetSearch } = useRunSearch({
    mutation: { onSuccess: (data) => setSearchResult(data) }
  });

  const handleSortFile = (file: File) => {
    runSort({ data: { file } });
  };

  const handleSearchSubmit = (file: File, target: number) => {
    runSearch({ data: { file, target: String(target) } });
  };

  const handleSortReset = () => { setSortResult(null); resetSort(); };
  const handleSearchReset = () => { setSearchResult(null); resetSearch(); };

  const sortErrorMsg = buildErrorMessage(
    sortError?.data?.error ?? sortError?.message ?? ""
  );
  const searchErrorMsg = buildErrorMessage(
    searchError?.data?.error ?? searchError?.message ?? ""
  );

  const showSortHero = !sortResult && !isSortPending;
  const showSearchHero = !searchResult && !isSearchPending;

  return (
    <Layout>
      <div className="w-full flex-grow flex flex-col items-center">
        {/* Tab switcher — always visible unless results are showing */}
        {((activeTab === "sort" && !sortResult) || (activeTab === "search" && !searchResult) || activeTab === "tools") && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 bg-secondary/70 p-1 rounded-2xl mb-8 mt-8"
          >
            <button
              onClick={() => setActiveTab("sort")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200",
                activeTab === "sort"
                  ? "bg-white text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <BarChart2 className="w-4 h-4" />
              Sorting
            </button>
            <button
              onClick={() => setActiveTab("search")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200",
                activeTab === "search"
                  ? "bg-white text-emerald-600 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Search className="w-4 h-4" />
              Searching
            </button>
            <button
              onClick={() => setActiveTab("tools")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200",
                activeTab === "tools"
                  ? "bg-white text-violet-600 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Wrench className="w-4 h-4" />
              General Tools
            </button>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {/* ── SORTING TAB ── */}
          {activeTab === "sort" && (
            <motion.div
              key="sort"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full flex flex-col items-center"
            >
              {showSortHero && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-3xl mx-auto text-center mb-10"
                >
                  <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-foreground tracking-tight mb-4">
                    Sort Faster in <span className="text-primary">Every Language</span>
                  </h2>
                  <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Upload a dataset and compare Quick Sort &amp; Merge Sort performance across Python, C++, and Rust — side by side, same data.
                  </p>
                </motion.div>
              )}

              {!sortResult && (
                <div className="w-full">
                  <FileUpload onFileSelect={handleSortFile} isLoading={isSortPending} />
                  {sortError && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-6 w-full max-w-2xl mx-auto bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl flex gap-3 shadow-sm"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-sm">Processing Failed</h4>
                        <p className="text-sm mt-1 text-destructive/90">{sortErrorMsg}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}

              {sortResult && !isSortPending && (
                <ResultsPanel data={sortResult} onReset={handleSortReset} />
              )}
            </motion.div>
          )}

          {/* ── SEARCHING TAB ── */}
          {activeTab === "search" && (
            <motion.div
              key="search"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="w-full flex flex-col items-center"
            >
              {showSearchHero && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-3xl mx-auto text-center mb-10"
                >
                  <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-foreground tracking-tight mb-4">
                    Search Faster in <span className="text-emerald-600">Every Language</span>
                  </h2>
                  <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Upload a dataset, enter a target value, and compare Linear Search &amp; Binary Search performance across Python, C++, and Rust.
                  </p>
                </motion.div>
              )}

              {!searchResult && (
                <div className="w-full flex flex-col items-center">
                  <SearchForm onSubmit={handleSearchSubmit} isLoading={isSearchPending} />
                  {searchError && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-6 w-full max-w-2xl mx-auto bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl flex gap-3 shadow-sm"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-sm">Search Failed</h4>
                        <p className="text-sm mt-1 text-destructive/90">{searchErrorMsg}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}

              {searchResult && !isSearchPending && (
                <SearchPanel data={searchResult} onReset={handleSearchReset} />
              )}
            </motion.div>
          )}

          {/* ── GENERAL TOOLS TAB ── */}
          {activeTab === "tools" && (
            <motion.div
              key="tools"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="w-full flex flex-col items-center"
            >
              <GeneralTools />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
