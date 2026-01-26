import React, { useState } from 'react';
import { Table } from './Table.tsx';

export function SimpleTable<T extends { id: string }>({
  columns,
  data,
  total,
  page,
  pageSize,
  onPageChange,
  onSearch,
  loading,
}: {
  columns: { key: keyof T; label: string }[];
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onSearch?: (search: string) => void;
  loading?: boolean;
}) {
  const [search, setSearch] = useState('');
  const header = columns.map(col => (
    <th key={String(col.key)} className="align-middle">{col.label}</th>
  ));
  const rows = data.length === 0
    ? <tr><td colSpan={columns.length} className="text-center">No data</td></tr>
    : data.map(row => (
        <tr key={row.id}>
          {columns.map(col => (
            <td key={String(col.key)} className="align-middle">{String(row[col.key])}</td>
          ))}
        </tr>
      ));
  return (
    <Table
      rows={rows}
      total={total}
      page={page}
      pageSize={pageSize}
      onPageChange={onPageChange}
      onSearch={onSearch}
      loading={loading}
    >
      {header}
    </Table>
  );
}
