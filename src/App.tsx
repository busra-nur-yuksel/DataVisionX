import React, { useState } from "react";
import { Upload } from "lucide-react";
import ChartView from "./components/ChartView";

type ParsedRow = Record<string, string | number>;

type AnalysisResult = {
  summary: string;
  rowCount: number;
  columnCount: number;
  columns: string[];
  sampleRows: string[][];
  originalText: string;
  parsedRows: ParsedRow[];
  numericColumns: string[];
  columnStats: any;
};

export default function App() {
  const [datasetName, setDatasetName] = useState<string | null>(null);
  const [results, setResults] = useState<AnalysisResult | null>(null);

  function analyzeCsv(text: string): AnalysisResult {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const rowCount = Math.max(lines.length - 1, 0);

    const headerLine = lines[0] ?? "";
    const columns = headerLine.split(",").map((c) => c.trim());
    const columnCount = columns.length;

    const dataLines = lines.slice(1);

    const sampleRows = dataLines.slice(0, 5).map((line) =>
      line.split(",").map((cell) => cell.trim())
    );

    const parsedRows: ParsedRow[] = dataLines.map((line) => {
      const cells = line.split(",");
      const row: ParsedRow = {};

      columns.forEach((col, idx) => {
        const raw = (cells[idx] ?? "").trim();
        const num = Number(raw);
        row[col] = !isNaN(num) && raw !== "" ? num : raw;
      });

      return row;
    });

    const numericColumns = columns.filter((col) => {
      if (parsedRows.length === 0) return false;
      return typeof parsedRows[0][col] === "number";
    });

    return {
      summary: `Detected a dataset with ${rowCount} rows and ${columnCount} columns.`,
      rowCount,
      columnCount,
      columns,
      sampleRows,
      parsedRows,
      originalText: text,
      numericColumns,
      columnStats: {},
    };
  }

  async function handleDatasetUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setDatasetName(file.name);

    const text = await file.text();
    const analysis = analyzeCsv(text);
    setResults(analysis);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">

      {/* HEADER */}
      <header className="py-10 text-center">
        {/* 🔵 DataVisionX MAVİ YAPILDI */}
        <h1 className="text-5xl font-extrabold tracking-tight text-sky-400 drop-shadow-lg">
          DataVisionX
        </h1>

        <p className="mt-3 text-slate-300 text-lg max-w-2xl mx-auto">
          Upload your data → Let the system analyze → Get smart visual insights.
        </p>
      </header>

      {/* UPLOAD BLOĞU */}
      <main className="max-w-3xl mx-auto px-4 pb-10">
        <div className="bg-slate-900/70 border border-slate-700 rounded-3xl p-6 shadow-2xl">

          <div className="flex items-center gap-3 mb-4">
            {/* 🔵 İKON MAVİ YAPILDI */}
            <Upload className="w-6 h-6 text-sky-400" />

            <h2 className="text-xl font-semibold">Upload Dataset (CSV / Excel)</h2>
          </div>

          <label className="mt-4 flex flex-col items-center justify-center border-2 border-dashed border-slate-600 rounded-2xl py-10 cursor-pointer hover:border-sky-400 hover:bg-slate-800/60 transition">
            <Upload className="w-10 h-10 mb-3 text-slate-300" />
            <span className="text-sm text-slate-300">
              Click to select your dataset
            </span>
            <input
              type="file"
              accept=".csv,.txt"
              className="hidden"
              onChange={handleDatasetUpload}
            />
          </label>

          {datasetName && (
            <p className="mt-4 text-sm text-slate-300">
              Uploaded: <span className="font-semibold">{datasetName}</span>
            </p>
          )}

          {/* 🔵 AI ANALYSIS SUMMARY — MOR → MAVİ */}
          {results && (
            <div className="mt-6 bg-sky-900/30 border border-sky-600/60 rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-sky-300 mb-1">
                AI Analysis Summary
              </h3>
              <p className="text-sm text-sky-100">{results.summary}</p>

              <p className="mt-2 text-xs text-sky-200/80">
                Rows: {results.rowCount} • Columns: {results.columnCount}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* ANALYSIS RESULT */}
      <section className="w-full px-8 pb-16">
        {results && <ChartView analysis={results} />}
      </section>
    </div>
  );
}
