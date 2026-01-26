import React, {useState} from 'react';
import {Tooltip, OverlayTriggerProps, OverlayTrigger} from "react-bootstrap";
import {toast} from "react-toastify";

export const UuidText = ({uuid}: { uuid: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(uuid).then(r => toast.success("Copied to clipboard"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const shortUuid = uuid.slice(0, 6) + '...';

  // Use JS default parameters for OverlayTrigger
  const placement: OverlayTriggerProps['placement'] = 'top';

  return (
    <OverlayTrigger overlay={<Tooltip id={`uuid-tooltip-${uuid}`}>{uuid}</Tooltip>} placement={placement}>
          <span
            style={{cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4}}
          >
            <span>{shortUuid}</span>
            <span onClick={handleCopy} title={copied ? 'Copied!' : 'Copy'}
                  style={{color: copied ? 'green' : undefined}}>
              <i className={'far fa-copy'}/>
            </span>
          </span>
    </OverlayTrigger>
  );
};
