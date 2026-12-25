import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Application render failed", { name: error.name });
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert">
          <h1>The application could not be displayed.</h1>
          <p>Please refresh the page to try again.</p>
        </main>
      );
    }
    return this.props.children;
  }
}
