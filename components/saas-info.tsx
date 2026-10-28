"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import { Info, X } from "lucide-react";
import { useOverlayMotion } from "./use-overlay-motion";
export function SaaSInfo() {
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { reveal, dismiss } = useOverlayMotion(panel);
  const close = useCallback(
    (restoreFocus = true) =>
      dismiss(() => {
        panel.current?.hidePopover();
        setOpen(false);
        if (restoreFocus) trigger.current?.focus();
      }),
    [dismiss],
  );
  useEffect(() => {
    if (!open) return;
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
  }, [open, close]);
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
          panel.current?.showPopover();
          setOpen(true);
          reveal(trigger.current);
        }}
        className="saas-info-toggle"
        aria-controls="saas-explanation"
        aria-expanded={open}
        aria-label="O que é SaaS?"
        aria-haspopup="dialog"
      >
        <Info size={19} />
      </button>
      <div
        ref={panel}
        id="saas-explanation"
        popover="manual"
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
      </div>
    </>
  );
}
