import React from "react";
import {EntityListMeta} from "@framework/state";

interface PaginationProps {
    meta: EntityListMeta;
    onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
    const { currentPage, totalPages, totalResources, pageSize } = meta;

    return (
        <div className="d-flex justify-content-between align-items-center w-100">
            <div className="text-muted">
                Page {currentPage} of {totalPages} | Showing {pageSize} per page | Total: {totalResources}
            </div>
            <ul className="pagination m-0 float-right">
                <li className={`page-item${currentPage <= 1 ? ' disabled' : ''}`}>
                    <a className="page-link" href="#" onClick={e => { e.preventDefault(); if (currentPage > 1) onPageChange(currentPage - 1); }}>«</a>
                </li>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <li key={p} className={`page-item${p === currentPage ? ' active' : ''}`}>
                        <a className="page-link" href="#" onClick={e => { e.preventDefault(); if (p !== currentPage) onPageChange(p); }}>{p}</a>
                    </li>
                ))}
                <li className={`page-item${currentPage >= totalPages ? ' disabled' : ''}`}>
                    <a className="page-link" href="#" onClick={e => { e.preventDefault(); if (currentPage < totalPages) onPageChange(currentPage + 1); }}>»</a>
                </li>
            </ul>
        </div>
    );
}
