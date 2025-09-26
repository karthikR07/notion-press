"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { BookRecord, BOOK_COLUMNS } from "@/types/book";
import clsx from "clsx";

type Props = {
  rows: BookRecord[];
  originalRows: BookRecord[];
  onChange: React.Dispatch<React.SetStateAction<BookRecord[]>>;
  onFilteredChange?: (rows: BookRecord[]) => void;
};

export default function EditableTable({ rows, originalRows, onChange, onFilteredChange }: Props) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns: ColumnDef<BookRecord>[] = useMemo(() => {
    return (BOOK_COLUMNS as unknown as string[]).map((key) => ({
      accessorKey: key,
      header: key,
      cell: ({ row, getValue }) => {
        const value = getValue() as string | number;
        const rowIndex = row.index;
        const colKey = key as keyof BookRecord;
        const original = originalRows[rowIndex]?.[colKey];
        const modified = original !== undefined && original !== value;
        return (
          <input
            className={clsx(
              "w-full px-2 py-1 border border-transparent focus:border-blue-400 focus:ring-2 focus:ring-blue-400/30 rounded-md bg-white",
              modified && "bg-amber-50"
            )}
            value={String(value ?? "")}
            onChange={(e) => {
              const nextValue = e.target.value;
              onChange((prev) =>
                prev.map((r, i) => (i === rowIndex ? ({ ...r, [colKey]: nextValue } as BookRecord) : r))
              );
            }}
          />
        );
      },
    }));
  }, [originalRows, onChange]);

  const table = useReactTable({
    data: rows,
    columns,
    state: { globalFilter, sorting },
    onSortingChange: setSorting,
    getRowId: (row) => row.__rowId,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    globalFilterFn: (row, columnId, filterValue) => {
      const v = String(row.getValue(columnId) ?? "").toLowerCase();
      return v.includes(String(filterValue).toLowerCase());
    },
  });

  const scrollParentRef = useRef<HTMLDivElement | null>(null);
  const rowVirtualizer = useVirtualizer({
    count: table.getRowModel().rows.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => 44,
    overscan: 12,
  });

  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  const filteredData = useMemo(
    () => table.getRowModel().rows.map((r) => r.original as BookRecord),
    [table, rows, globalFilter, sorting]
  );

  useEffect(() => {
    if (onFilteredChange) onFilteredChange(filteredData);
  }, [filteredData, onFilteredChange]);

  return (
    <div className="w-full">
      <div className="flex gap-2 items-center mb-3">
        <input
          className="px-3 py-2 border rounded w-full sm:w-80"
          placeholder="Filter..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
        />
        <div className="text-sm text-gray-500">
          Rows: {table.getRowModel().rows.length} of {rows.length}
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="grid grid-cols-5 bg-gray-100 text-gray-700 border-b border-gray-200 sticky top-0 z-10">
          {(BOOK_COLUMNS as unknown as string[]).map((col) => (
            <button
              key={col}
              className="text-left px-3 py-2 font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400/40 border-r border-gray-200 last:border-r-0"
              onClick={() => {
                table.setSorting((prev) => {
                  const existing = prev.find((s) => s.id === col);
                  const dir = existing?.desc ? undefined : existing ? true : false;
                  const next = dir === undefined ? [] : [{ id: col, desc: dir }];
                  return next as SortingState;
                });
              }}
            >
              {col}
            </button>
          ))}
        </div>

        <div ref={scrollParentRef} id="table-scroll-area" className="h-[560px] overflow-auto relative bg-white">
          <div style={{ height: totalSize, position: "relative" }}>
            {virtualRows.map((vr) => {
              const row = table.getRowModel().rows[vr.index];
              return (
                <div
                  key={row.id}
                  className={clsx(
                    "grid grid-cols-5 border-b last:border-b-0 border-gray-200 hover:bg-blue-50 transition-colors",
                    vr.index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  )}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${vr.start}px)`,
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <div key={cell.id} className="px-3 py-2 border-r border-gray-200 last:border-r-0">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex justify-end mt-2 text-xs text-gray-500">
        {virtualRows.length > 0 ? (
          <span>
            Showing {virtualRows[0].index + 1}-{virtualRows[virtualRows.length - 1].index + 1} of {table.getRowModel().rows.length}
          </span>
        ) : (
          <span>Showing 0-0 of {table.getRowModel().rows.length}</span>
        )}
      </div>
    </div>
  );
};


