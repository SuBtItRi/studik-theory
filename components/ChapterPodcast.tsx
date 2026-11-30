"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Status = "idle" | "playing" | "paused" | "unsupported";

function splitForSpeech(text: string, maxLen = 180): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const sentences = cleaned.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) || [cleaned];
  const chunks: string[] = [];
  let buf = "";
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if ((buf + " " + s).trim().length <= maxLen) {
      buf = (buf + " " + s).trim();
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) buf = s;
      else {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        buf = "";
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function pickRussianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("ru")) ||
    voices.find((v) => /russian|рус/i.test(v.name)) ||
    null
  );
}

export function ChapterPodcast({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  const chunks = useMemo(() => splitForSpeech(text), [text]);
  const [status, setStatus] = useState<Status>("idle");
  const [index, setIndex] = useState(0);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setStatus("unsupported");
      return;
    }
    const load = () => {
      voiceRef.current = pickRussianVoice();
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  function speakFrom(start: number) {
    if (!window.speechSynthesis || chunks.length === 0) return;
    window.speechSynthesis.cancel();
    setIndex(start);

    const run = (i: number) => {
      if (i >= chunks.length) {
        setStatus("idle");
        setIndex(0);
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[i]);
      utter.lang = "ru-RU";
      utter.rate = 1;
      if (voiceRef.current) utter.voice = voiceRef.current;
      utter.onend = () => {
        const next = i + 1;
        setIndex(next);
        run(next);
      };
      utter.onerror = () => setStatus("idle");
      setStatus("playing");
      window.speechSynthesis.speak(utter);
    };
    run(start);
  }

  function onPlay() {
    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }
    speakFrom(0);
  }

  function onPause() {
    if (status !== "playing") return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }

  function onStop() {
    window.speechSynthesis.cancel();
    setStatus("idle");
    setIndex(0);
  }

  const progress =
    chunks.length === 0 ? 0 : Math.min(100, Math.round((index / chunks.length) * 100));

  return (
    <section className="podcast panel" aria-label="Подкаст главы">
      <div className="podcast-head">
        <div>
          <div className="kicker">Подкаст</div>
          <strong>Прослушать главу</strong>
          <p className="muted">
            Озвучка исходного текста «{title}» в браузере (без перефразирования).
          </p>
        </div>
      </div>
      {status === "unsupported" ? (
        <p className="muted">В этом браузере озвучка недоступна.</p>
      ) : (
        <>
          <div className="podcast-controls">
            {status === "playing" ? (
              <button type="button" className="btn" onClick={onPause}>
                Пауза
              </button>
            ) : (
              <button type="button" className="btn" onClick={onPlay}>
                {status === "paused" ? "Продолжить" : "Слушать"}
              </button>
            )}
            <button
              type="button"
              className="btn ghost"
              onClick={onStop}
              disabled={status === "idle"}
            >
              Стоп
            </button>
          </div>
          <div className="progress-bar" aria-hidden>
            <span style={{ width: `${status === "idle" ? 0 : progress}%` }} />
          </div>
          <p className="muted podcast-meta">
            {status === "playing" || status === "paused"
              ? `Фрагмент ${Math.min(index + 1, chunks.length)} из ${chunks.length}`
              : `${chunks.length} фрагментов · русский голос, если есть в системе`}
          </p>
        </>
      )}
    </section>
  );
}
