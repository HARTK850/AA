export type Page = 'home';

export interface TableRequestOptions {
  rowCount: number;
  columnCount: number;
}

export interface TableData {
  title: string;
  columns: string[];
  rows: string[][];
  summary?: string;
}
