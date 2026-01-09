// src/serviceWorkerRegistration.js

export function register() {
    if (navigator.serviceWorker) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/service-worker.js")
          .then((registration) => {
            console.log("Service Worker registered: ", registration);
          })
          .catch((error) => {
            console.log("Service Worker registration failed: ", error);
          });
      });
    }
  }
  
  export function unregister() {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.unregister();
      });
    }
  }
  