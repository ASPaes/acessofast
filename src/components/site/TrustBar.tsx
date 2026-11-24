import { useState } from "react";
import { MapPin, ScrollText, Headphones } from "lucide-react";

type ClientLogo = {
  name: string;
  src: string;
  /* Altura da imagem quando a padrão (max-h-6) deixa a logo pequena demais. */
  imgClassName?: string;
  /* Nome escrito ao lado, para logo que é só um símbolo. */
  label?: string;
};

const CLIENT_LOGOS: ClientLogo[] = [
  { name: "ASP Softwares", src: "/logo-asp.png" },
  { name: "Delvale", src: "/logo-delvale.png" },
  { name: "Feax Informática", src: "/logo-feax.png", imgClassName: "max-h-8" },
  { name: "Consysa Informática", src: "/logo-consysa.png", label: "Consysa Informática" },
];

const badges = [
  { icon: MapPin, label: "Dados em região brasileira" },
  { icon: ScrollText, label: "LGPD-ready" },
  { icon: Headphones, label: "Suporte em PT-BR" },
];

/* Se a imagem não carregar, mostra o nome da empresa em vez de um ícone quebrado. */
function ClientLogoSlot({ logo }: { logo: ClientLogo }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-10 items-center justify-center gap-2 rounded-md bg-surface-2 px-3">
      {failed ? (
        <span className="text-sm font-semibold text-text">{logo.name}</span>
      ) : (
        <>
          <img
            src={logo.src}
            alt={logo.label ? "" : logo.name}
            className={`${logo.imgClassName ?? "max-h-6"} w-auto object-contain`}
            loading="lazy"
            onError={() => setFailed(true)}
          />
          {logo.label && (
            <span className="text-[13px] font-semibold leading-tight text-text">{logo.label}</span>
          )}
        </>
      )}
    </div>
  );
}

export function TrustBar() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
          Confiam na Acessofast
        </p>
        <div className="mx-auto mt-6 grid max-w-4xl grid-cols-2 items-center gap-6 md:grid-cols-4">
          {CLIENT_LOGOS.map((logo) => (
            <ClientLogoSlot key={logo.name} logo={logo} />
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {badges.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-text"
            >
              <Icon className="h-4 w-4 text-primary" strokeWidth={1.75} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
