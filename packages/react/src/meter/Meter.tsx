/** Meter wraps React Aria's Meter, which gives the role, the range, and the value text. */
import { useEffect } from "react";
import { Label as AriaLabel, Meter as AriaMeter } from "react-aria-components";
import "./meter.css";

export interface MeterProps {
  /** Visible text that names what is measured. It is the accessible name. */
  label: string;
  /** Visible text that states the amount, such as "23 of 30 passed". It is also read as the value. */
  valueText: string;
  /** The amount. Defaults to `min`. A value outside the range is clamped to its nearest end. */
  value?: number;
  /** The smallest amount. Defaults to 0. */
  min?: number;
  /** The largest amount. Defaults to 100. Greater than `min`; otherwise the bar is empty. */
  max?: number;
  className?: string;
}

export function Meter({
  label,
  valueText,
  min = 0,
  max = 100,
  value = min,
  className,
}: MeterProps) {
  useEffect(() => {
    if (!label.trim()) {
      console.warn("Meter: label is empty. A meter needs a visible label that names the amount.");
    }
    if (!valueText.trim()) {
      console.warn("Meter: valueText is empty. State the amount in words, such as 23 of 30.");
    }
  }, [label, valueText]);

  const amount = Math.max(min, Math.min(value, max));
  const fraction = max > min ? (amount - min) / (max - min) : 0;

  return (
    <AriaMeter
      className={className ? `ds-meter ${className}` : "ds-meter"}
      value={amount}
      minValue={min}
      maxValue={max}
      valueLabel={valueText}
    >
      <div className="ds-meter__header">
        <AriaLabel className="ds-meter__label">{label}</AriaLabel>
        <span className="ds-meter__value">{valueText}</span>
      </div>
      <div className="ds-meter__track">
        <div className="ds-meter__fill" style={{ inlineSize: `${fraction * 100}%` }} />
      </div>
    </AriaMeter>
  );
}
