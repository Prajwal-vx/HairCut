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
    "inline-flex items-center justify-center font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#822b37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f2ea]";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5 min-h-11",
    md: "px-5 py-2.5 text-sm gap-2 min-h-[44px]",
    lg: "px-7 py-3 text-base gap-2.5 min-h-[48px]",
  }[size];

  const variantStyles = {
    primary: "bg-[#822b37] text-[#fffdf9] font-semibold hover:bg-[#69232e]",
    secondary: "bg-[#fffdf9] text-[#26201c] border border-[#e1d7ca] hover:bg-[#f0e9de]",
    outline: "border border-[#822b37]/40 text-[#822b37] hover:bg-[#f7eeeb] hover:border-[#822b37]",
    ghost: "text-[#72675d] hover:text-[#26201c] hover:bg-[#f0e9de]",
    danger: "bg-[#f7eeeb] text-[#822b37] border border-[#822b37]/20 hover:bg-[#f1e2df]",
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
