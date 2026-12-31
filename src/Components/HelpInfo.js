import React, { useEffect, useRef, useState } from "react";
import { BsInfoCircle } from "react-icons/bs";

function HelpInfo() {
    const [isOpen, setIsOpen] = useState(false);
    const [isPinned, setIsPinned] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!isPinned) {
            return undefined;
        }

        const handleOutsideClick = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsPinned(false);
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [isPinned]);

    const handleMouseEnter = () => {
        if (!isPinned) {
            setIsOpen(true);
        }
    };

    const handleMouseLeave = () => {
        if (!isPinned) {
            setIsOpen(false);
        }
    };

    const handleFocus = () => {
        setIsOpen(true);
    };

    const handleBlur = (event) => {
        if (!isPinned && !event.currentTarget.contains(event.relatedTarget)) {
            setIsOpen(false);
        }
    };

    const handleToggle = () => {
        if (isPinned) {
            setIsPinned(false);
            setIsOpen(false);
        } else {
            setIsPinned(true);
            setIsOpen(true);
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "Escape") {
            setIsPinned(false);
            setIsOpen(false);
        }
    };

    return (
        <div
            ref={containerRef}
            className="help-info"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
        >
            <button
                type="button"
                className="help-info-button"
                aria-label="How to use this chess clock"
                aria-expanded={isOpen}
                aria-controls="help-info-panel"
                onClick={handleToggle}
            >
                <BsInfoCircle aria-hidden="true" />
            </button>

            {isOpen && (
                <div
                    id="help-info-panel"
                    className="help-info-panel"
                    role="region"
                    aria-label="Usage instructions"
                >
                    <h2 className="help-info-title">How to use</h2>
                    <ul className="help-info-list">
                        <li>
                            <strong>Set time:</strong> Enter minutes (&lt; 100) and seconds (&lt; 60) for each player.
                        </li>
                        <li>
                            <strong>Start / Pause:</strong> Click Play to start or Pause to stop the clock temporarily.
                        </li>
                        <li>
                            <strong>Switch turn:</strong> Press Space after your move to toggle between clocks.
                        </li>
                        <li>
                            <strong>Reset:</strong> Click Stop to reset both timers to 0.
                        </li>
                        <li>
                            <strong>No increment:</strong> Both clocks count straight down to zero.
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
}

export default HelpInfo;
