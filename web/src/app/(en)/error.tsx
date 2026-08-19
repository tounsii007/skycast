"use client";

// Route error boundary for the English tree. One line on purpose: the implementation is
// shared with the localized tree's app/(intl)/error.tsx so the two roots can never drift.
import { RouteErrorBoundary } from "@/components/shell/RouteErrorBoundary";

export default RouteErrorBoundary;
