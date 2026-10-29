"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";
import { useOverlayMotion } from "./use-overlay-motion";
export function SaaSInfo() {
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [nativePopover, setNativePopover] = useState(true);
  useEffect(() => {
    setNativePopover(typeof HTMLElement.prototype.showPopover === "function");
    setMounted(true);
  }, []);
  const { reveal, dismiss } = useOverlayMotion(panel);
  const close = useCallback(
    (restoreFocus = true) =>
      dismiss(() => {
        if (nativePopover) panel.current?.hidePopover();
        setOpen(false);
        if (restoreFocus) trigger.current?.focus();
      }),
    [dismiss, nativePopover],
  );
  useEffect(() => {
    if (!open) return;
    reveal(trigger.current);
    const outside = (e: PointerEvent) => {
      if (
        !panel.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        close(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open, close, reveal]);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => {
          if (open) {
            close();
            return;
          }
          if (nativePopover) panel.current?.showPopover();
          setOpen(true);
        }}
        className="saas-info-toggle"
        aria-controls="saas-explanation"
        aria-expanded={open}
        aria-label="O que é SaaS?"
        aria-haspopup="dialog"
      >
        <Info size={19} />
      </button>
      {mounted && createPortal(<div
        ref={panel}
        id="saas-explanation"
        popover={nativePopover ? "manual" : undefined}
        hidden={!nativePopover && !open}
        data-fallback={!nativePopover || undefined}
        className="saas-popover"
        role="dialog"
        aria-labelledby="saas-explanation-title"
      >
        <div className="saas-popover-heading">
          <h4 id="saas-explanation-title">O que é SaaS?</h4>
          <button
            type="button"
            onClick={() => close()}
            aria-label="Fechar explicação"
          >
            <X size={19} />
          </button>
        </div>
        <p>
          SaaS significa Software as a Service, ou Software como Serviço. É um
          sistema disponibilizado pela internet, normalmente mediante
          assinatura. Neste plano, além do site, desenvolvo funcionalidades para
          ajudar na administração do negócio, como agendamentos, gerenciamento
          de clientes, profissionais e horários. A implantação é cobrada uma
          vez, enquanto a mensalidade corresponde ao uso e à manutenção do
          sistema durante a contratação.
        </p>
      </div>, document.body)}
    </>
  );
}
