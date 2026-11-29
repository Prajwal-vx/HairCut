"use client";

import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "solid" | "bordered";
  hoverable?: boolean;
}

export function Card({
  children,
  variant = "glass",
  hoverable = false,
  className = "",
  ...props
}: CardProps) {
  const variantStyles = {
    glass: "glass-card",
    solid: "bg-[#fffdf8] border border-[#ded5c8]",
    bordered: "bg-transparent border border-[#ded5c8]",
  }[variant];

  const hoverStyles = hoverable
    ? "transition-colors hover:border-[#b41429]/40"
    : "";

  return (
    <div
      className={`rounded-lg p-4 sm:p-6 ${variantStyles} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
