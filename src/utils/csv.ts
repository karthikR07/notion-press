import Papa, { ParseResult } from "papaparse";
import { Book, BookRecord, BOOK_COLUMNS } from "@/types/book";

export function parseCsv(text: string): { rows: BookRecord[]; errors: string[] } {
  const results: ParseResult<Book> = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: (field) => field === "PublishedYear",
  }) as unknown as ParseResult<Book>;

  const errors: string[] = [];
  const rows: BookRecord[] = [];

  for (const err of results.errors ?? []) {
    errors.push(`${err.type}: ${err.message}`);
  }

  const fields = (results.meta.fields ?? []) as string[];
  for (const col of BOOK_COLUMNS) {
    if (!fields.includes(col)) {
      errors.push(`Missing required column: ${col}`);
    }
  }

  (results.data || []).forEach((row, idx) => {
    const record: BookRecord = {
      __rowId: `${idx}`,
      Title: row.Title ?? "",
      Author: row.Author ?? "",
      Genre: row.Genre ?? "",
      PublishedYear: (row as Book).PublishedYear ?? "",
      ISBN: row.ISBN ?? "",
    };
    rows.push(record);
  });

  return { rows, errors };
}

export function toCsv(rows: BookRecord[]): string {
  const data = rows.map(({ __rowId: _, ...rest }) => rest);
  return Papa.unparse(data, { columns: BOOK_COLUMNS as unknown as string[] });
}


