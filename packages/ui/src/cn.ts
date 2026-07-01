import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names, resolving conflicts. Shared by web + future UI. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
