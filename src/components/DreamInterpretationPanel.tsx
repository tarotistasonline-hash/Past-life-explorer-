import React, { useState } from "react";
import { Moon, Sparkles, CloudMoon, BookOpen, Volume2, Lock, RefreshCw, Compass } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import type { SupportedLanguage } from "../types";

interface DreamInterpretationPanelProps {
  onSendToOuija?: (word: string, message: string) => void;
  isPaywallEnabled: boolean;
  freeLimit: number;
  remainingFree: number;
  isPassUnlocked: boolean;
  isCreatorUnlimited: boolean;
  onOpenPaywall: () => void;
  onConsumeFreeConsultation: () => void;
  mpLink: string;
  passPriceArs: string;
}

interface DreamResult {
  dreamTitle: string;
  mainSymbolism: string;
  subconsciousEcho: string;
  futureOracle: string;
  mysticAdvice: string;
  luckyOuijaWord: string;
  isAiEnhanced?: boolean;
}

const DREAM_PRESETS: Record<SupportedLanguage, Array<{ label: string; text: string }>> = {
  es: [
    { label: "Volar sobre el mar", text: "Soñé que volaba alto sobre un océano nocturno iluminado por estrellas doradas." },
    { label: "Caer al vacío", text: "Soñé que caía por un abismo sin fin pero al final aterrizaba suavemente sobre flores." },
    { label: "Puerta secreta", text: "Soñé que encontraba una puerta antigua y secreta detrás de un librero en una mansión." },
    { label: "Agua cristalina", text: "Soñé que nadaba en un río de aguas cristalinas y luminosas que brillaban en la oscuridad." },
  ],
  en: [
    { label: "Flying over the ocean", text: "I dreamed I was flying high over a night ocean lit by golden stars." },
    { label: "Falling into the void", text: "I dreamed I was falling endlessly into an abyss but landed softly on flowers." },
    { label: "Secret door", text: "I dreamed I found an ancient secret door hidden behind a bookshelf in a mansion." },
    { label: "Crystal waters", text: "I dreamed I swam in a crystal-clear, glowing river in the dark." },
  ],
  pt: [
    { label: "Voando sobre o mar", text: "Sonhei que voava alto sobre um oceano noturno iluminado por estrelas douradas." },
    { label: "Caindo no vazio", text: "Sonhei que caía em um abismo sem fim, mas a pousava suavemente sobre flores." },
    { label: "Porta secreta", text: "Sonhei que encontrava uma porta antiga e secreta atrás de uma estante." },
    { label: "Águas cristalinas", text: "Sonhei que nadava em um rio de águas cristalinas e luminosas no escuro." },
  ],
  fr: [
    { label: "Voler sur l'océan", text: "J'ai rêvé que je volais haut au-dessus d'un océan nocturne éclairé par des étoiles dorées." },
    { label: "Tomber dans le vide", text: "J'ai rêvé que je tombais dans un abîme sans fin et atterrissais doucement sur des fleurs." },
    { label: "Porte secrète", text: "J'ai rêvé que je trouvais une porte secrète cachée derrière une bibliothèque." },
    { label: "Eaux cristallines", text: "J'ai rêvé que je nageais dans une rivière d'eau cristalline et lumineuse." },
  ],
  it: [
    { label: "Volare sull'oceano", text: "Ho sognato di volare in alto su un oceano notturno illuminato da stelle d'oro." },
    { label: "Cadere nel vuoto", text: "Ho sognato di cadere in un abisso senza fine atterrando dolcemente sui fiori." },
    { label: "Porta segreta", text: "Ho sognato di trovare un'antica porta segreta nascosta dietro una libreria." },
    { label: "Acque cristalline", text: "Ho sognato di nuotare in un fiume di acque cristalline e luminose nel buio." },
  ],
  de: [
    { label: "Über dem Ozean fliegen", text: "Ich träumte, ich flog hoch über einem nächtlichen Ozean, beleuchtet von goldenen Sternen." },
    { label: "Ins Nichts fallen", text: "Ich träumte, ich fiel endlos in einen Abgrund, landete aber sanft auf Blumen." },
    { label: "Geheime Tür", text: "Ich träumte, ich fand eine alte geheime Tür hinter einem Bücherregal." },
    { label: "Kristallklares Wasser", text: "Ich träumte, ich schwamm in einem kristallklaren, leuchtenden Fluss im Dunkeln." },
  ],
};

export const DreamInterpretationPanel: React.FC<DreamInterpretationPanelProps> = ({
  onSendToOuija,
  isPaywallEnabled,
  freeLimit,
  remainingFree,
  isPassUnlocked,
  isCreatorUnlimited,
  onOpenPaywall,
  onConsumeFreeConsultation,
}) => {
  const { language } = useLanguage();
  const [dreamText, setDreamText] = useState<string>("");
  const [seekerName, setSeekerName] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<DreamResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const presets = DREAM_PRESETS[language] || DREAM_PRESETS.es;
  const canConsult = isCreatorUnlimited || isPassUnlocked || !isPaywallEnabled || remainingFree > 0;

  const handleInterpret = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!dreamText.trim()) return;

    if (!canConsult) {
      onOpenPaywall();
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/dreams/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dreamText: dreamText.trim(),
          seekerName: seekerName.trim() || "Viajero Onírico",
          language,
        }),
      });

      if (!res.ok) throw new Error("Error en la interpretación onírica");
      const data = await res.json();
      setResult(data.reading);

      if (isPaywallEnabled && !isPassUnlocked && !isCreatorUnlimited) {
        onConsumeFreeConsultation();
      }
    } catch (err) {
      console.error(err);
      setResult({
        dreamTitle: "Visión del Velo Nocturno",
        mainSymbolism: "Tus sueños reflejan un umbral de transición emocional y la búsqueda de claridad en tu mundo interior.",
        subconsciousEcho: "El subconsciente te invita a integrar experiencias recientes y liberar cargas que ya no necesitas sostener.",
        futureOracle: "Se aproxima una revelación o sincronicidad clave que te orientará en tu próxima decisión importante.",
        mysticAdvice: "Medita en los símbolos centrales de tu visión antes de dormir para sintonizar con tus guías astrales.",
        luckyOuijaWord: "CLARIDAD",
        isAiEnhanced: false,
      });
      if (isPaywallEnabled && !isPassUnlocked && !isCreatorUnlimited) {
        onConsumeFreeConsultation();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = async () => {
    if (!result) return;
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const textToSpeech = `${result.dreamTitle}. ${result.mainSymbolism} ${result.subconsciousEcho} ${result.futureOracle} Consejo místico: ${result.mysticAdvice}`;

    setIsSpeaking(true);
    try {
      const ttsRes = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSpeech, voice: "Fenrir" }),
      });
      if (ttsRes.ok) {
        const ttsData = await ttsRes.json();
        if (ttsData.audioData) {
          const audio = new Audio(`data:${ttsData.mimeType || "audio/mp3"};base64,${ttsData.audioData}`);
          audio.onended = () => setIsSpeaking(false);
          audio.onerror = () => setIsSpeaking(false);
          audio.play();
          return;
        }
      }
    } catch {
      // ignore
    }
    setIsSpeaking(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in p-4 sm:p-6 bg-[#090412]/95 border border-indigo-500/40 rounded-3xl backdrop-blur-xl shadow-[0_0_50px_rgba(99,102,241,0.25)] text-indigo-100 font-gothic">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-4 border-b border-indigo-900/60">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-400/50 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)]">
            <CloudMoon className="w-6 h-6 text-indigo-300 animate-pulse" />
          </div>
          <div>
            <h2 className="font-cinzel font-bold text-lg sm:text-2xl text-indigo-100 tracking-wide">
              {language === "en" ? "Dream Oracle & Meaning" : language === "pt" ? "Oráculo e Significado dos Sonhos" : language === "fr" ? "Oracle & Signification des Rêves" : language === "it" ? "Oracolo & Significato dei Sogni" : language === "de" ? "Traum-Orakel & Bedeutung" : "Oráculo y Significado de los Sueños"}
            </h2>
            <p className="text-xs text-indigo-300/80 font-gothic">
              {language === "en" ? "Decode your night visions, archetypes, and astral messages." : "Decodifica tus visiones nocturnas, arquetipos y mensajes del plano astral."}
            </p>
          </div>
        </div>

        {/* Allowance / Quota Badge */}
        {isPaywallEnabled && !isPassUnlocked && !isCreatorUnlimited && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/90 border border-indigo-500/40 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-indigo-200">
              {remainingFree} / {freeLimit} {language === "en" ? "free dreams" : "sueños gratis"}
            </span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleInterpret} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider font-cinzel text-indigo-300 mb-1">
              {language === "en" ? "Your Name or Alias" : "Tu Nombre o Alias"}
            </label>
            <input
              type="text"
              value={seekerName}
              onChange={(e) => setSeekerName(e.target.value)}
              placeholder={language === "en" ? "e.g. Elena" : "ej. Elena"}
              className="w-full px-4 py-2.5 bg-black/60 border border-indigo-700/60 rounded-xl text-indigo-100 placeholder-indigo-500/60 text-sm focus:outline-none focus:border-indigo-400 transition"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-cinzel text-indigo-300 mb-1">
              {language === "en" ? "Quick Presets" : "Sugerencias de Sueños"}
            </label>
            <select
              onChange={(e) => {
                if (e.target.value) setDreamText(e.target.value);
              }}
              defaultValue=""
              className="w-full px-4 py-2.5 bg-black/60 border border-indigo-700/60 rounded-xl text-indigo-100 text-sm focus:outline-none focus:border-indigo-400 transition cursor-pointer"
            >
              <option value="" disabled>
                {language === "en" ? "Select a dream prompt..." : "Elige un tipo de sueño..."}
              </option>
              {presets.map((p, i) => (
                <option key={i} value={p.text} className="bg-[#0f091a] text-indigo-100">
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider font-cinzel text-indigo-300 mb-1">
            {language === "en" ? "Describe your dream in detail..." : "Cuéntanos los detalles de tu sueño..."}
          </label>
          <textarea
            rows={4}
            value={dreamText}
            onChange={(e) => setDreamText(e.target.value)}
            placeholder={language === "en" ? "Describe objects, flying, colors, emotions, or strange encounters..." : "Describe objetos, si volabas, colores, emociones, personas o lugares extraños..."}
            className="w-full px-4 py-3 bg-black/60 border border-indigo-700/60 rounded-xl text-indigo-100 placeholder-indigo-500/60 text-sm focus:outline-none focus:border-indigo-400 transition resize-none"
            required
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {!canConsult && (
            <button
              type="button"
              onClick={onOpenPaywall}
              className="px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 hover:bg-amber-500/30 text-xs uppercase font-cinzel font-semibold flex items-center gap-2 cursor-pointer transition"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{language === "en" ? "Unlock Unlimited Dreams" : "Desbloquear Sueños Ilimitados"}</span>
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading || !dreamText.trim()}
            className="ml-auto px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-cinzel font-bold text-xs sm:text-sm tracking-wider uppercase border border-indigo-300/40 shadow-[0_0_25px_rgba(99,102,241,0.4)] transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-200" />
                <span>{language === "en" ? "Decoding Dream..." : "Decodificando Sueño..."}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-200" />
                <span>{language === "en" ? "Interpret Dream" : "Interpretar Sueño"}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results Section */}
      {result && (
        <div className="mt-6 p-5 sm:p-7 bg-black/75 border border-indigo-500/60 rounded-2xl shadow-2xl space-y-5 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-900/60 pb-3">
            <div>
              <span className="text-[10px] uppercase font-cinzel tracking-[0.2em] text-indigo-400">
                {language === "en" ? "Dream Oracle Revelation" : "Revelación del Oráculo Onírico"}
              </span>
              <h3 className="font-cinzel font-bold text-xl sm:text-2xl text-indigo-100 tracking-wide mt-0.5">
                "{result.dreamTitle}"
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSpeak}
                className="px-3 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-600/60 text-xs font-cinzel flex items-center gap-1.5 cursor-pointer transition"
                title="Escuchar voz del oráculo"
              >
                <Volume2 className={`w-4 h-4 ${isSpeaking ? "text-amber-400 animate-pulse" : "text-indigo-300"}`} />
                <span>{isSpeaking ? (language === "en" ? "Speaking..." : "Transmitiendo...") : (language === "en" ? "Listen" : "Escuchar")}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/50 space-y-1.5">
              <div className="flex items-center gap-2 text-indigo-300 font-cinzel font-semibold text-xs tracking-wider">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>{language === "en" ? "Main Symbolism" : "Simbolismo Principal"}</span>
              </div>
              <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed font-gothic">
                {result.mainSymbolism}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/50 space-y-1.5">
              <div className="flex items-center gap-2 text-indigo-300 font-cinzel font-semibold text-xs tracking-wider">
                <CloudMoon className="w-4 h-4 text-purple-400" />
                <span>{language === "en" ? "Subconscious Echo" : "Ecos del Subconsciente"}</span>
              </div>
              <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed font-gothic">
                {result.subconsciousEcho}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-700/60 space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-300 font-cinzel font-semibold text-xs tracking-wider">
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>{language === "en" ? "Future Oracle & Guidance" : "Guía y Revelación Futura"}</span>
            </div>
            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed font-gothic">
              {result.futureOracle}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-[10px] uppercase font-cinzel tracking-widest text-indigo-300">
                {language === "en" ? "Mystic Advice" : "Consejo Místico"}
              </span>
              <p className="text-xs sm:text-sm text-indigo-100 italic">
                "{result.mysticAdvice}"
              </p>
            </div>

            {onSendToOuija && (
              <button
                type="button"
                onClick={() => onSendToOuija(result.luckyOuijaWord || "SUEÑOS", result.dreamTitle)}
                className="px-4 py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-amber-200 border border-indigo-500/60 text-xs font-cinzel font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 transition shadow-lg"
              >
                <Compass className="w-4 h-4 text-amber-300" />
                <span>{language === "en" ? "Send to Ouija" : "Enviar a Ouija"}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
