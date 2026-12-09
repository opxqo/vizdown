// Adapted from thesysdev/openui (docs/app/debug/components/RenderErrorBoundary.tsx)
// MIT License — Copyright (c) Thesys Inc.

import { Component, type ReactNode } from 'react';

interface Props {
  resetKey: string;
  title?: string;
  hint?: string;
  retryLabel?: string;
  children: ReactNode;
}

interface State {
  error: Error | null;
  lastResetKey: string;
}

export class RenderErrorBoundary extends Component<Props, State> {
  state: State = { error: null, lastResetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey !== state.lastResetKey) {
      return { error: null, lastResetKey: props.resetKey };
    }
    return null;
  }

  render() {
    if (this.state.error) {
      return (
        <div className="m-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-fd-foreground">
          <div className="font-semibold text-red-600 dark:text-red-400">
            {this.props.title}
          </div>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-fd-background/80 p-3 font-mono text-xs">
            {this.state.error.message}
          </pre>
          {this.props.hint ? (
            <p className="mt-2 text-xs text-fd-muted-foreground">{this.props.hint}</p>
          ) : null}
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="mt-3 rounded-md border border-fd-border bg-fd-background px-3 py-1 text-xs font-medium hover:bg-fd-accent"
          >
            {this.props.retryLabel}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
