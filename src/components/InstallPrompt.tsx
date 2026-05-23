import React, { useState, useEffect } from "react";
import { Share, PlusSquare, X } from "lucide-react";

export const InstallPrompt: React.FC = () => {
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Detecta se é dispositivo iOS
    const isIos = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent);
    };

    // Detecta se já está rodando como PWA instalado (Standalone)
    const isInStandaloneMode = () => {
      return (
        "standalone" in window.navigator && (window.navigator as any).standalone
      );
    };

    // Se for iOS e não estiver instalado, mostra o aviso
    if (isIos() && !isInStandaloneMode()) {
      const promptDismissed = localStorage.getItem("iosInstallPromptDismissed");
      if (!promptDismissed) {
        setShowPrompt(true);
      }
    }
  }, []);

  const dismissPrompt = () => {
    setShowPrompt(false);
    localStorage.setItem("iosInstallPromptDismissed", "true");
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-[100] animate-in slide-in-from-bottom-full">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 relative">
        <button
          onClick={dismissPrompt}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full p-1"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <h3 className="text-sm font-black text-slate-800 tracking-tight">
            Instale o Prontuário APH
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Para uso offline durante a expedição, adicione este sistema à sua
            tela inicial.
          </p>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center gap-3">
          <div className="flex flex-col gap-2 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-2">
              1. Toque em <Share className="w-4 h-4 text-blue-500" />{" "}
              (Compartilhar) na barra do Safari.
            </span>
            <span className="flex items-center gap-2">
              2. Selecione <PlusSquare className="w-4 h-4 text-slate-800" />{" "}
              Adicionar à Tela de Início.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
