import React from 'react';

interface ContentHeaderTitleProps {
  icon?: string;
  children: React.ReactNode;
  iconColor?: string;
}

const ContentHeaderTitle = (props: ContentHeaderTitleProps) => {
  const {icon, children, iconColor} = props;
  const iconTextColor = iconColor ? `text-${iconColor}` : 'text-danger  ';

  return <h1 className="text-dark">
    {icon && <i className={`fa ${icon} mr-2 ${iconTextColor}`}/>} {children}
  </h1>
};

export default ContentHeaderTitle;
