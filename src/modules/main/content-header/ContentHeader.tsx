import React from 'react';

const ContentHeader = ({ children }: { children: React.ReactNode }) => (
    <div className="content-header mb-3">
        {children}
    </div>
);

export default ContentHeader;
