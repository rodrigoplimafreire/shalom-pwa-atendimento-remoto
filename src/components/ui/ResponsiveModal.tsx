import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ResponsiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  variant?: "default" | "danger" | "warning";
}

export function ResponsiveModal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  variant = "default",
}: ResponsiveModalProps) {
  // Previne rolagem do fundo quando a modal está aberta
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Definição do tema baseado na variante de risco
  const theme = {
    default: { text: "text-blue-600", bg: "bg-blue-50" },
    danger: { text: "text-red-600", bg: "bg-red-50" },
    warning: { text: "text-amber-600", bg: "bg-amber-50" },
  }[variant];

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-end md:items-center">
      {/* OVERLAY (Fundo escuro com desfoque) */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* CONTAINER DA MODAL (Bottom Sheet no Mobile, Modal no Desktop) */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full md:w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-4 md:zoom-in-95 duration-200"
      >
        {/* HANDLE DO BOTTOM SHEET (Apenas visual no mobile) */}
        <div
          className="w-full flex justify-center pt-4 pb-2 md:hidden"
          onClick={onClose}
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* CABEÇALHO */}
        <header className="px-6 py-4 md:pt-6 border-b border-slate-100 flex items-start justify-between shrink-0">
          <div className="flex gap-4">
            {icon && (
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${theme.bg} ${theme.text}`}
              >
                {icon}
              </div>
            )}
            <div>
              <h3 className="text-lg font-black text-slate-800 tracking-tight leading-tight mt-0.5">
                {title}
              </h3>
              {description && (
                <p className="text-xs font-medium text-slate-500 mt-1">
                  {description}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* CORPO (Injeta conteúdo extra se houver) */}
        {children && (
          <div className="p-6 overflow-y-auto flex-1 text-slate-600 text-sm font-medium">
            {children}
          </div>
        )}

        {/* RODAPÉ (Ações) */}
        {footer && (
          <footer className="px-6 py-5 border-t border-slate-100 bg-slate-50/50 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 shrink-0">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
