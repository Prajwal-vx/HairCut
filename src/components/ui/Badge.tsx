"use client";

import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "gold" | "green" | "red" | "stone" | "blue";
  size?: "sm" | "md";
}

export function Badge({
  children,
  variant = "gold",
  size = "sm",
  className = "",
  ...props
}: BadgeProps) {
  const variantStyles = {
    gold: "bg-[#fff1f3] text-[#9e1e30] border-[#b41429]/20",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-red-50 text-red-700 border-red-200",
    stone: "bg-[#f0e9de] text-[#645b50] border-[#ded5c8]",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
  }[variant];

  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-md border ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
