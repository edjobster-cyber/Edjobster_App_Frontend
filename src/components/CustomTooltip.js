import React, { useState } from "react";
import { createPortal } from "react-dom";
import "./CustomTooltip.css";

const CustomTooltip = ({ text, children }) => {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleEnter = (e) => {
    const rect = e.target.getBoundingClientRect();
    setPos({
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    });
    setShow(true);
  };

  return (
    <>
      <span
        className="tooltip-wrapper"
        onMouseEnter={handleEnter}
        onMouseLeave={() => setShow(false)}
      >
        {children}
      </span>

      {show &&
        createPortal(
          <div className="tooltip-box" style={{ left: pos.x, top: pos.y }}>
            {text}
            <div className="tooltip-arrow" />
          </div>,
          document.body
        )}
    </>
  );
};

export default CustomTooltip;
