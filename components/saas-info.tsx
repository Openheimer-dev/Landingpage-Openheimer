"use client";
import { Info, X } from "lucide-react";
export function SaaSInfo() {
  return (
    <>
      <button
        type="button"
        popoverTarget="saas-explanation"
        className="saas-info-toggle"
        aria-label="O que é SaaS?"
        aria-haspopup="dialog"
      >
        <Info size={19} />
      </button>
      <div
        id="saas-explanation"
        popover="auto"
        className="saas-popover"
        role="dialog"
        aria-labelledby="saas-explanation-title"
      >
        <div className="saas-popover-heading">
          <h4 id="saas-explanation-title">O que é SaaS?</h4>
          <button
            type="button"
            popoverTarget="saas-explanation"
            popoverTargetAction="hide"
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
