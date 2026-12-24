import React, { useCallback, useState } from "react";
import { UploadCloud, FileText, X, AlertCircle, PlayCircle, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export function FileUpload({ onFileSelect, isLoading }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndSetFile = (file: File) => {
    setError(null);
    const name = file.name.toLowerCase();
    if (!name.endsWith('.txt') && !name.endsWith('.csv')) {
      setError("Unsupported file type. Please upload a .txt or .csv file containing numeric values.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError("File is too large. Maximum size is 10 MB.");
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  const generateSampleFile = () => {
    const numbers = Array.from({ length: 10000 }, () => Math.floor(Math.random() * 100000));
    const blob = new Blob([numbers.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_10k_numbers.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (selectedFile) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white border rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="overflow-hidden">
                <h3 className="font-semibold text-foreground truncate" title={selectedFile.name}>
                  {selectedFile.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(2)} KB •{" "}
                  {selectedFile.name.toLowerCase().endsWith('.csv') ? 'CSV File' : 'Text File'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={clearFile}
                disabled={isLoading}
                className="text-muted-foreground hover:text-destructive shrink-0"
              >
                <X className="w-5 h-5" />
              </Button>
              <Button 
                className="w-full sm:w-auto rounded-full px-6"
                size="lg"
                disabled={isLoading}
                onClick={() => onFileSelect(selectedFile)}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Data...
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-5 h-5 mr-2" />
                    Run Algorithms
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-200 ease-in-out bg-white/50 backdrop-blur-sm",
          isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-border hover:border-primary/50 hover:bg-gray-50/50",
          error ? "border-destructive/50 bg-destructive/5" : ""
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
            isDragging ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "bg-secondary text-secondary-foreground"
          )}>
            <UploadCloud className="w-10 h-10" />
          </div>
          
          <div>
            <h3 className="text-xl font-display font-semibold text-foreground">
              Upload your dataset
            </h3>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
              Drag and drop a{" "}
              <span className="font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">.txt</span>
              {" "}or{" "}
              <span className="font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">.csv</span>
              {" "}file with numeric values — one per line or comma-separated.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-4 rounded-xl">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex items-center gap-4 w-full max-w-xs">
          <div className="h-px bg-border flex-1"></div>
          <span className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Need test data?</span>
          <div className="h-px bg-border flex-1"></div>
        </div>
        <Button variant="outline" onClick={generateSampleFile} className="rounded-full">
          <Download className="w-4 h-4 mr-2" />
          Download Sample 10k Dataset
        </Button>
      </div>
    </div>
  );
}
