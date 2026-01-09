import React, { Component } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx"; // Path to your App component
import "./index.css"; // Your global styles
import * as serviceWorkerRegistration from './serviceWorkerRegistration'; // Optional if using Service Worker

// Error Boundary Component
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // You can log the error to an error reporting service
    console.error(error, info);
  }

  render() {
    if (this.state.hasError) {
      // Fallback UI when an error occurs
      return <h1>Something went wrong.</h1>;
    }

    return this.props.children;
  }
}

// Create the root and render the app inside the error boundary
const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// If you are building a PWA, you can enable the service worker:
serviceWorkerRegistration.register();
