"use client";

import type { ReactNode } from "react";

type ConfirmSubmitButtonProps = {
  children: ReactNode;
  confirmation: string;
};

export function ConfirmSubmitButton({
  children,
  confirmation,
}: ConfirmSubmitButtonProps) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(confirmation)) event.preventDefault();
      }}
      className="eyebrow text-red-800 underline-offset-4 hover:underline"
    >
      {children}
    </button>
  );
}
