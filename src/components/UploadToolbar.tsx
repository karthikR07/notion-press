"use client";

import { useRef } from "react";
import { toCsv } from "@/utils/csv";
import { BookRecord } from "@/types/book";

type Props = {
  onUpload: (rows: BookRecord[]) => void;
  onReset: () => void;
  hasEdits: boolean;
  currentRows: BookRecord[];
  filteredRows?: BookRecord[];
  onGenerateFake: (count: number) => void;
};

export default function UploadToolbar({ onUpload, onReset, hasEdits, currentRows, filteredRows, onGenerateFake }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    const source = filteredRows !== undefined ? filteredRows : currentRows;
    const csv = toCsv(source);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "edited_books.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-2 items-center">
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const text = await file.text();
            const { parseCsv } = await import("@/utils/csv");
            const { rows } = parseCsv(text);
            onUpload(rows);
          }}
        />
        <button
          className="px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
          onClick={() => fileRef.current?.click()}
        >
          Upload CSV
        </button>
        <button
          className="px-3 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          onClick={() => onGenerateFake(10000)}
        >
          Generate 10k
        </button>
      </div>
      <div className="flex gap-2">
        <button
          className="px-3 py-2 rounded-md border border-gray-300 hover:bg-gray-50 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300/60"
          onClick={onReset}
          disabled={!hasEdits}
        >
          Reset All Edits
        </button>
        <button
          className="px-3 py-2 rounded-md bg-black text-white hover:bg-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-800/30"
          onClick={handleDownload}
          disabled={currentRows.length === 0}
        >
          Download CSV
        </button>
      </div>
    </div>
  );
}


