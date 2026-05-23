import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Ativação do Motor PWA Offline
import { registerSW } from "virtual:pwa-register";

registerSW({
  onNeedRefresh() {
    // Aqui poderíamos forçar um reload caso houvesse atualização do app
  },
  onOfflineReady() {
    console.log("App pronto para funcionar offline em áreas remotas.");
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
