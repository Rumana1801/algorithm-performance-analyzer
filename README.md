# Multilanguage Algorithm Performance Analyzer

A full-stack web app that runs the same sorting and searching algorithms in **Python, C++, and Rust** on your own dataset and compares execution times side by side. Built as my M.S. Computer Science capstone at Clarkson University.

## Features

- Upload a `.txt` or `.csv` file of numbers (one per line or comma-separated, up to 10 MB)
- Sorting: Quick Sort, Merge Sort, Bubble Sort
- Searching: Linear Search, Binary Search (returns the index in the original data)
- All implementations launch concurrently with Node.js child processes and `Promise.all()`
- Each program times only its own algorithm

## Application Screenshots

### Sorting Performance
![Sorting Performance](screenshots/sorting.png)

### Searching Performance
![Searching Performance](screenshots/searching.png)

### Random Dataset Generator
![Dataset Generator](screenshots/dataset-generator.png)

## Results

Measured by running one implementation at a time (median of repeated runs), on random integers in a Replit environment (Intel Xeon Platinum 8581C, 4 logical cores). Times are in milliseconds.

| Algorithm | Size | Python | C++ | Rust |
|---|---|---|---|---|
| Quick Sort | 100,000 | 147.89 | 21.86 | 22.18 |
| Merge Sort | 100,000 | 154.01 | 19.30 | 14.21 |
| Bubble Sort | 10,000 | 5,462 | 72.26 | 52.99 |
| Linear Search | 100,000 | 5.33 | 0.0751 | 0.0508 |

Times shown in the app differ because implementations run concurrently there and compete for CPU.

## Tech Stack

React, Vite, Tailwind CSS, Node.js, Express, TypeScript, Python, C++, Rust, OpenAPI

## Run Locally

Requires Node.js 20.19+ or 22.12+, pnpm, Python 3, g++ and rustc.

```bash
pnpm install



# Terminal 1: API (port 8081)
PORT=8081 pnpm --filter @workspace/api-server run dev

# Terminal 2: frontend (http://localhost:5173)
pnpm --filter @workspace/sort-compare run dev
```

C++ and Rust programs compile automatically when the API starts.

## Development

Built with AI assistance. Replit Agent generated application code from my prompts, and the algorithm implementations were prepared with an AI assistant. I defined the design and reviewed, tested, and validated the results.
