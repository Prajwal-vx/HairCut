"use client";

import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className = "",
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-colors duration-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b41429] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3ec]";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5 min-h-11",
    md: "px-5 py-2.5 text-sm gap-2 min-h-[44px]",
    lg: "px-7 py-3 text-base gap-2.5 min-h-[48px]",
  }[size];

  const variantStyles = {
    primary: "bg-[#b41429] text-[#fffdf8] font-semibold hover:bg-[#8e1022]",
    secondary: "bg-[#fffdf8] text-[#24211e] border border-[#ded5c8] hover:bg-[#f0e9de]",
    outline: "border border-[#b41429]/40 text-[#9e1e30] hover:bg-[#fff1f3] hover:border-[#b41429]",
    ghost: "text-[#645b50] hover:text-[#24211e] hover:bg-[#f0e9de]",
    danger: "bg-[#fff1f3] text-[#9e1e30] border border-[#b41429]/20 hover:bg-[#ffe3e8]",
  }[variant];

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
