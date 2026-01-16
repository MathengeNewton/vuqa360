import React, { useRef, useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Tooltip as MaterialTooltip } from "@material-tailwind/react";

export const Tooltip = ({ content, placement, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const tooltipRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleTooltip = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div ref={tooltipRef} style={{ display: "inline-block" }}>
      <div onClick={handleToggleTooltip}>{children}</div>
      {isOpen && (
        <div>
          <MaterialTooltip content={content} placement={placement} />
        </div>
      )}
    </div>
  );
};

Tooltip.propTypes = {
  content: PropTypes.node.isRequired,
  placement: PropTypes.oneOf(["top", "bottom", "left", "right"]),
  children: PropTypes.node.isRequired,
};

Tooltip.defaultProps = {
  placement: "top",
};

export default Tooltip;
