import React from 'react';

const ContentHeaderSubtitle = ({ icon = 'fa-list-alt', children }: { icon?: string, children: React.ReactNode }) => (
    <h4 className="text-muted mt-2">
        <i className={`fa ${icon} fa-xs mr-1`} />
        <small className="text-muted text-md">{children}</small>
    </h4>
);

export default ContentHeaderSubtitle;
