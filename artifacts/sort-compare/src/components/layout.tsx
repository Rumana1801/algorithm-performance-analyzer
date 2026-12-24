import React from "react";
import { BarChart3, Github } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-foreground leading-none">Algorithm Performance Analyzer</h1>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mt-0.5">Capstone Project</p>
            </div>
          </div>
          <nav>
            <a 
              href="https://github.com/Rumana1801/algorithm-performance-analyzer"
              target="_blank" 
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors p-2 flex items-center gap-2 text-sm font-medium"
            >
              <Github className="w-5 h-5" />
              <span className="hidden sm:inline">View Source</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-grow flex flex-col py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        {children}
      </main>

      <footer className="border-t py-8 mt-auto bg-white/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>Academic Algorithm Performance Analysis Project</p>
          <p className="mt-1">Designed for robust processing of large numeric datasets.</p>
        </div>
      </footer>
    </div>
  );
}
