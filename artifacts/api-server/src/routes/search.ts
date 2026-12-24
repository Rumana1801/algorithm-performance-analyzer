/**
 * Search Route
 * POST /search — accepts a multipart file upload (.txt or .csv) and a target value,
 * runs Linear Search and Binary Search in Python, C++, and Rust, and returns a comparison.
 */

import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import multer, { MulterError } from "multer";
import { runAllSearchers } from "../lib/runner";

const router: IRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter(_req, file, cb) {
    const name = file.originalname.toLowerCase();
    if (!name.endsWith(".txt") && !name.endsWith(".csv")) {
      cb(new Error("Only .txt and .csv files are accepted."));
      return;
    }
    cb(null, true);
  },
});

router.post(
  "/search",
  upload.single("file"),
  async (req, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded. Please upload a .txt or .csv file containing numeric values." });
      return;
    }

    const targetStr = req.body?.target as string | undefined;
    if (!targetStr || targetStr.trim() === "") {
      res.status(400).json({ error: "Target value is required. Please enter the number you want to search for." });
      return;
    }

    const target = Number(targetStr);
    if (isNaN(target)) {
      res.status(400).json({ error: `"${targetStr}" is not a valid number. Please enter a numeric target value.` });
      return;
    }

    const fileName = req.file.originalname;
    const rawContent = req.file.buffer.toString("utf-8");

    const tokens: string[] = rawContent
      .split(/\r?\n/)
      .flatMap((line) => line.split(","))
      .map((token) => token.trim())
      .filter((token) => token.length > 0);

    if (tokens.length === 0) {
      res.status(400).json({ error: "The uploaded file is empty. Please provide a file with at least one number." });
      return;
    }

    const numbers: number[] = [];
    const invalidTokens: string[] = [];

    for (const token of tokens) {
      const value = Number(token);
      if (Number.isNaN(value)) {
        invalidTokens.push(token);
      } else {
        numbers.push(value);
      }
    }

    if (invalidTokens.length > 0) {
      const preview = invalidTokens.slice(0, 5).join(", ");
      const extra = invalidTokens.length > 5 ? ` … and ${invalidTokens.length - 5} more` : "";
      res.status(400).json({
        error: `Non-numeric values found: ${preview}${extra}. Every value must be a valid number.`,
      });
      return;
    }

    req.log.info({ fileName, totalValues: numbers.length, target }, "Starting search comparison");

    const result = await runAllSearchers(numbers, target, fileName);

    req.log.info({ fileName, totalValues: numbers.length, target }, "Search comparison completed");

    res.json(result);
  }
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
router.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof MulterError && err.code === "LIMIT_FILE_SIZE") {
    res.status(400).json({ error: "The file is too large. Maximum allowed size is 10 MB." });
    return;
  }
  res.status(400).json({ error: err.message || "File upload failed. Please try again." });
});

export default router;
