import React from "react";
import { Globe } from "lucide-react";
import { CountryVisitItem } from "../types";

export function countryCodeToFlag(code: string): string {
  const clean = (code || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(clean)) return "🌍";
  const first = 0x1f1e6 + (clean.charCodeAt(0) - 65);
  const second = 0x1f1e6 + (clean.charCodeAt(1) - 65);
  return String.fromCodePoint(first, second);
}

interface CountryVisitsCardProps {
  countries?: CountryVisitItem[];
  locale: string;
  compact?: boolean;
}

export const CountryVisitsCard: React.FC<CountryVisitsCardProps> = ({
  countries = [],
  locale,
  compact = false,
}) => {
  const totalTracked = countries.reduce((acc, item) => acc + (item.visits || 0), 0);

  return (
    <div
      className={`${
        compact
          ? "p-2.5 rounded-lg bg-black/45 border border-emerald-500/30 space-y-1.5"
          : "p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/35 space-y-2.5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-1.5">
          <Globe className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} text-emerald-400 shrink-0`} />
          <span
            className={`${
              compact ? "text-[10px]" : "text-[11px]"
            } uppercase tracking-wider font-cinzel font-bold text-emerald-300`}
          >
            Visitas por País
          </span>
        </div>
        {countries.length > 0 && (
          <span className="text-[10px] font-mono text-emerald-300/80">
            {countries.length} {countries.length === 1 ? "país" : "países"}
          </span>
        )}
      </div>

      {countries.length === 0 ? (
        <p className="text-[11px] font-gothic text-purple-200/75 leading-relaxed">
          El desglose por país comenzó a registrarse ahora y se actualizará automáticamente con cada nuevo visitante real.
        </p>
      ) : (
        <div
          className={`space-y-1.5 overflow-y-auto pr-1 ${
            compact ? "max-h-36" : "max-h-52"
          }`}
        >
          {countries.map((item) => {
            const pct = totalTracked > 0 ? Math.round((item.visits / totalTracked) * 100) : 0;
            return (
              <div
                key={item.code}
                className="p-2 rounded-lg bg-purple-950/45 border border-purple-800/40 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="text-base leading-none shrink-0" aria-hidden="true">
                      {countryCodeToFlag(item.code)}
                    </span>
                    <span className="font-gothic text-purple-100 truncate">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono text-purple-300/65 shrink-0">
                      {item.code}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[10px] font-mono text-emerald-300/80">
                      {pct}%
                    </span>
                    <span className="font-cinzel font-bold text-emerald-200">
                      {item.visits.toLocaleString(locale)}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1 rounded-full bg-black/50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-500"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
