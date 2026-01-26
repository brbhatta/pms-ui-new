import React, {ReactNode} from 'react';

export function Table({rows, children, loading}: {
  rows: ReactNode;
  children: ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover text-sm" style={{minHeight: '180px'}}>
        <thead>
        <tr>{children}</tr>
        </thead>
        <tbody>
        {loading ? (
          <tr>
            <td colSpan={React.Children.count(children)} className="text-center">Loading...</td>
          </tr>
        ) : rows}
        </tbody>
      </table>
    </div>
  );
}

export function TableHeader({children, sortable}: { children: ReactNode; sortable?: boolean }) {
  return <th className="align-middle">{children}{sortable && <span className="ml-1">⇅</span>}</th>;
}
