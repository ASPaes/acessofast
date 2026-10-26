import { useState } from "react";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { REQUISITOS_SENHA } from "@/lib/revendedor";

/**
 * Campo de senha nova da área do revendedor: mostra a regra (lib/revendedor) e
 * marca cada requisito conforme a pessoa digita. Sem campo de confirmação, então
 * o botão de mostrar a senha é o que evita erro de digitação.
 */
export function CampoSenha({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (valor: string) => void;
  className: string;
}) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div>
      <div className="relative">
        <input
          type={visivel ? "text" : "password"}
          className={`${className} pr-11`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
          maxLength={72}
        />
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-text-muted hover:text-text"
        >
          {visivel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
        {REQUISITOS_SENHA.map((r) => {
          const ok = r.ok(value);
          return (
            <li
              key={r.rotulo}
              className={`flex items-center gap-1.5 ${ok ? "text-success" : "text-text-muted"}`}
            >
              {ok ? (
                <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              ) : (
                <Circle className="h-3 w-3 shrink-0" />
              )}
              {r.rotulo}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
