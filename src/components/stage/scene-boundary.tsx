"use client";

import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  onError?: () => void;
}

/** If WebGL fails for any reason, render nothing: the still images stay visible. */
export class SceneBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError?.();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
