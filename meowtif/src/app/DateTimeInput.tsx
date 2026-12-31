"use client";

import { useEffect, useRef } from "react";
import { getDefaultDateTime } from "./shared/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

const DateTimeInput = ({ value, onChange, className }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const el = inputRef.current;
    if (!el || el.value) return;

    const initialValue = getDefaultDateTime(0);
    el.value = initialValue;
    onChange(initialValue);
  }, [onChange]);

  return (
    <input
      ref={inputRef}
      type="datetime-local"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
      required
    />
  );
};

export default DateTimeInput;
