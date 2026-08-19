"use client";

// Route error boundary for the localized tree. One line on purpose: the implementation is
// shared with the English tree's app/(en)/error.tsx so the two roots can never drift.
import { RouteErrorBoundary } from "@/components/shell/RouteErrorBoundary";

export default RouteErrorBoundary;
