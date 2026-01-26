import React from "react";

export function TableSearch({ search, setSearch, onSearch }: { search: string; setSearch: (v: string) => void; onSearch?: (search: string) => void; }) {
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (onSearch) onSearch(search);
    };
    return (
        <form onSubmit={handleSearch} className="float-right d-flex" style={{ gap: 8 }}>
            <input
                type="text"
                className="form-control form-control-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search..."
                style={{ maxWidth: 200 }}
            />
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>
    );
}