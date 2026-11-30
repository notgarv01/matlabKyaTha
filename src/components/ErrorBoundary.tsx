"use client";

import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFF8EC] p-6 text-[#14281D]">
          <div className="max-w-md rounded-[24px] border-[1.5px] border-[#14281D]/15 bg-white p-6 text-center space-y-3 shadow-sm">
            <h2 className="font-display text-xl font-bold">
              Something went sideways
            </h2>
            <p className="text-xs text-[#14281D]/75">
              Please reload to start a clean temporary session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ripen-btn rounded-full bg-[#BFE860] px-5 py-2 text-xs font-bold text-[#14281D]"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
