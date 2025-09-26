"use client";

import { useMemo, useState } from "react";
import UploadToolbar from "@/components/UploadToolbar";
import EditableTable from "@/components/EditableTable";
import { BookRecord } from "@/types/book";
import { faker } from "@faker-js/faker";

export default function Home() {
  const [originalRows, setOriginalRows] = useState<BookRecord[]>([]);
  const [rows, setRows] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState<string | null>(null);
  const [filteredRows, setFilteredRows] = useState<BookRecord[] | undefined>(undefined);

  const hasEdits = useMemo(() => {
    if (rows.length !== originalRows.length) return true;
    for (let i = 0; i < rows.length; i++) {
      const a = rows[i];
      const b = originalRows[i];
      if (!b) return true;
      if (
        a.Title !== b.Title ||
        a.Author !== b.Author ||
        a.Genre !== b.Genre ||
        String(a.PublishedYear) !== String(b.PublishedYear) ||
        a.ISBN !== b.ISBN
      )
        return true;
    }
    return false;
  }, [rows, originalRows]);

  const handleUpload = (newRows: BookRecord[]) => {
    setLoading("Loading CSV...");
    setTimeout(() => {
      setOriginalRows(newRows.map((r, i) => ({ ...r, __rowId: String(i) })));
      setRows(newRows.map((r, i) => ({ ...r, __rowId: String(i) })));
      setLoading(null);
    }, 0);
  };

  const handleReset = () => setRows(originalRows.map((r) => ({ ...r })));

  const handleGenerateFake = (count: number) => {
    setLoading(`Generating ${count.toLocaleString()} rows...`);
    setTimeout(() => {
      const gen: BookRecord[] = Array.from({ length: count }, (_, i) => ({
        __rowId: String(i),
        Title: faker.lorem.words({ min: 2, max: 5 }),
        Author: faker.person.fullName(),
        Genre: faker.helpers
          .arrayElement(["Fiction", "Non-Fiction", "Sci-Fi", "Fantasy", "History", "Mystery"]) as string,
        PublishedYear: faker.number.int({ min: 1900, max: 2025 }),
        ISBN: faker.number.int({ min: 1_000_000_000_000, max: 9_999_999_999_999 }).toString(),
      }));
      setOriginalRows(gen.map((r) => ({ ...r })));
      setRows(gen);
      setLoading(null);
    }, 0);
  };

  return (
    <div className="min-h-screen p-6 sm:p-10 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold">CSV Book Editor</h1>
          <span className="text-sm text-gray-500">Edit, filter, sort, and export</span>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <UploadToolbar
            onUpload={handleUpload}
            onReset={handleReset}
            hasEdits={hasEdits}
            currentRows={rows}
            filteredRows={filteredRows}
            onGenerateFake={handleGenerateFake}
          />
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="p-10 text-center text-gray-600 bg-white rounded-lg border border-gray-200 shadow-sm">
              {loading}
            </div>
          ) : (
            <EditableTable rows={rows} originalRows={originalRows} onChange={setRows} onFilteredChange={setFilteredRows} />
          )}
        </div>
    </div>
  );
}
