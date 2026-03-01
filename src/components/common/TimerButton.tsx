"use client";

import React, { useState, useEffect } from "react";

interface TimerButtonProps {
  onClick: () => void;
  seconds: number;
  label: string;
  disabled?: boolean;
  className?: string;
}

export const TimerButton: React.FC<TimerButtonProps> = ({
  onClick,
  seconds,
  label,
  disabled = false,
  className = "",
}) => {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const isCountingDown = timeLeft > 0;

  return (
    <button
      onClick={onClick}
      disabled={disabled || isCountingDown}
      className={`btn btn-primary ${className}`}
    >
      {isCountingDown ? `Aguarde (${timeLeft}s)` : label}
    </button>
  );
};
