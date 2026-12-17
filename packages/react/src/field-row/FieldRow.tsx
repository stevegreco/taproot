/**
 * Field row is layout only, and React Aria has no component for it, so this is plain React. The
 * fields share grid rows by subgrid: see field-row.css.
 */
import { Children, type ReactNode } from "react";
import "./field-row.css";

export interface FieldRowProps {
  /** The fields, in reading order. Pass each one directly, not inside a fragment or a wrapper. */
  children: ReactNode;
  /** Optional buttons that apply to the fields, after the last one. */
  actions?: ReactNode;
  className?: string;
}

export function FieldRow({ children, actions, className }: FieldRowProps) {
  const hasActions = Children.toArray(actions).length > 0;
  return (
    <div className={className ? `ds-field-row ${className}` : "ds-field-row"}>
      {/* The width at which everything fits on one line depends on the number of fields. */}
      <div className="ds-field-row__row" data-fields={Children.toArray(children).length}>
        {children}
        {hasActions ? <div className="ds-field-row__actions">{actions}</div> : null}
      </div>
    </div>
  );
}
