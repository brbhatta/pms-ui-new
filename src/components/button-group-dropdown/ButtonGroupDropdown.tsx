import React from "react";
import { Dropdown, ButtonGroup } from "react-bootstrap";

export type ButtonAction = {
  label?: string;
  url?: string;
  icon?: string;
  className?: string;
  divider?: boolean;
  type?: "delete" | string;
};

export type MainButton = {
  label?: string;
  url?: string;
  icon?: string;
  className?: string;
};

export type ButtonGroupDropdownProps = {
  actions?: ButtonAction[];
  main?: MainButton | null;
  className?: string;
  onActionClick?: (action: ButtonAction, event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
};

const ButtonGroupDropdown: React.FC<ButtonGroupDropdownProps> = ({
  actions = [],
  main = null,
  className,
  onActionClick,
}) => {
  const handleClick = (
    action: ButtonAction,
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => {
    if (onActionClick) {
      e.preventDefault();
      onActionClick(action, e);
    }
  };

  const mainLabel = main?.label ?? "Action";
  const mainIcon = main?.icon;

  return (
    <Dropdown as={ButtonGroup} size="sm" align="end">
      <Dropdown.Toggle
        variant="default"
        className={`btn-sm btn-flat ${className ?? main?.className ?? "btn-default"}`}
      >
        {mainIcon ? <i className={`${mainIcon} mr-1`} /> : null}
        {mainLabel}
      </Dropdown.Toggle>

      <Dropdown.Menu className="dropdown-menu-right" role="menu">
        {actions.map((action, index) => {
          if (action.divider) {
            return <Dropdown.Divider key={`divider-${index}`} />;
          }

          const isDelete = action.type === "delete";
          const label = action.label ?? "Action";
          const icon = action.icon;

          return (
            <Dropdown.Item
              key={index}
              className={`${action.className ?? ""} ${isDelete ? "text-danger" : ""}`}
              href={action.url ?? "#"}
              onClick={(e: any) => handleClick(action, e)}
            >
              {icon ? <i className={`${icon} mr-1`} /> : null}
              {label}
            </Dropdown.Item>
          );
        })}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default ButtonGroupDropdown;
