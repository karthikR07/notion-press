export type Book = {
  Title: string;
  Author: string;
  Genre: string;
  PublishedYear: number | string;
  ISBN: string;
};

export type BookRecord = Book & { __rowId: string };

export const BOOK_COLUMNS = [
  "Title",
  "Author",
  "Genre",
  "PublishedYear",
  "ISBN",
] as const;

export type BookColumn = typeof BOOK_COLUMNS[number];


