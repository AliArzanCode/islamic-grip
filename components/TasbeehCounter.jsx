"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "islamic-grip-tasbeeh";
const COMMON_TARGETS = [33, 99, 100, 1000];

export default function TasbeehCounter() {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [lastCount, setLastCount] = useState(null);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [targetInput, setTargetInput] = useState("33");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [vibrationEnabled, setVibrationEnabled] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const audioContextRef = useRef(null);

  useEffect(() => {
    try {
      const savedState = window.localStorage.getItem(STORAGE_KEY);
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        if (Number.isSafeInteger(parsedState.count) && parsedState.count >= 0) {
          setCount(parsedState.count);
        }
        if (Number.isSafeInteger(parsedState.target) && parsedState.target > 0) {
          setTarget(parsedState.target);
          setTargetInput(String(parsedState.target));
        }
      }
    } catch (error) {
      console.error("Unable to load the saved Tasbeeh counter.", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, target }));
    } catch (error) {
      console.error("Unable to save the Tasbeeh counter.", error);
    }
  }, [count, target, isLoaded]);

  useEffect(() => {
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const playSound = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    audioContextRef.current ??= new AudioContext();
    const context = audioContextRef.current;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.12);
  };

  const incrementCount = () => {
    setLastCount(count);
    setCount((currentCount) => currentCount + 1);
    if (soundEnabled) playSound();
    if (vibrationEnabled && typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(25);
    }
  };

  const resetCount = () => {
    if (window.confirm("Reset your Tasbeeh count to zero?")) {
      setCount(0);
      setLastCount(null);
    }
  };

  const saveTarget = (event) => {
    event.preventDefault();
    const nextTarget = Number(targetInput);
    if (!Number.isSafeInteger(nextTarget) || nextTarget <= 0) return;
    setTarget(nextTarget);
    setIsTargetModalOpen(false);
  };

  const progress = Math.min((count / target) * 100, 100);
  const targetCompleted = count === target;

  return (
    <section className="relative mx-auto my-8 w-[min(94%,42rem)] overflow-hidden rounded-[2rem] border border-[#D4AF37]/60 bg-[#064E3B] px-5 py-8 text-[#F8F1E5] shadow-[0_24px_70px_rgba(6,78,59,0.28)] sm:px-10 sm:py-11">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent 0 18px, #D4AF37 19px 20px, transparent 21px 38px), repeating-linear-gradient(-45deg, transparent 0 18px, #D4AF37 19px 20px, transparent 21px 38px)",
          maskImage: "linear-gradient(to bottom, black, transparent 75%)",
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 400 250"
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[82%] -translate-x-1/2 text-[#D4AF37] opacity-20"
        fill="none"
      >
        <path
          d="M24 250V132a176 176 0 0 1 352 0v118"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-1/3 hidden flex-col gap-2 opacity-70 sm:flex"
      >
        {Array.from({ length: 11 }, (_, index) => (
          <span
            key={index}
            className="h-3 w-3 rounded-full border border-[#F8F1E5]/70 bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.35)]"
          />
        ))}
        <span className="ml-1 h-10 w-1 rounded-full bg-[#D4AF37]" />
        <span className="ml-0.5 h-5 w-2 rounded-b-full bg-[#D4AF37]" />
      </div>

      <div className="relative mx-auto max-w-lg text-center">
        <p className="text-2xl text-[#D4AF37]" aria-hidden="true">☾ ✦ 🕌</p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.32em] text-[#D4AF37]">
          A moment of remembrance
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Tasbeeh Counter</h2>
        <p className="mt-2 text-sm text-[#F8F1E5]/75">Pause, breathe, and remember.</p>

        <div
          aria-live="polite"
          aria-atomic="true"
          className={`mx-auto mt-7 flex h-32 w-32 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#F8F1E5] text-5xl font-semibold tabular-nums text-[#064E3B] shadow-[0_0_0_8px_rgba(212,175,55,0.12),0_12px_30px_rgba(0,0,0,0.25)] transition-transform duration-300 sm:h-36 sm:w-36 sm:text-6xl ${
            targetCompleted ? "scale-105" : ""
          }`}
        >
          {count}
        </div>
        <p className="mt-4 text-sm font-medium text-[#F8F1E5]/85">
          Target: <span className="font-bold text-[#D4AF37]">{target}</span>
        </p>

        <button
          type="button"
          onClick={incrementCount}
          aria-label="Count one Tasbeeh"
          className="mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-[#D4AF37] bg-gradient-to-br from-emerald-700 to-[#032f24] text-4xl shadow-[0_10px_28px_rgba(0,0,0,0.3)] transition hover:scale-105 hover:shadow-[0_0_26px_rgba(212,175,55,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] active:scale-95 sm:h-28 sm:w-28"
        >
          <span aria-hidden="true">☝</span>
        </button>
        <p className="mt-2 text-xs text-[#F8F1E5]/70">Tap to count</p>

        <div
          className="mt-6 h-2.5 overflow-hidden rounded-full bg-black/25"
          role="progressbar"
          aria-label="Progress toward Tasbeeh target"
          aria-valuemin={0}
          aria-valuemax={target}
          aria-valuenow={Math.min(count, target)}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#f4d77d] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[#F8F1E5]/70">{Math.round(progress)}% complete</p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setIsTargetModalOpen(true)}
            className="rounded-full border border-[#D4AF37]/70 px-4 py-2 text-sm font-semibold text-[#F8F1E5] transition hover:bg-[#D4AF37]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          >
            Set Target
          </button>
          <button
            type="button"
            onClick={resetCount}
            className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-[#F8F1E5] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              if (lastCount !== null) {
                setCount(lastCount);
                setLastCount(null);
              }
            }}
            disabled={lastCount === null}
            className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-[#F8F1E5] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Undo
          </button>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-5 text-xs text-[#F8F1E5]/80">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(event) => setSoundEnabled(event.target.checked)}
              className="accent-[#D4AF37]"
            />
            Sound
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={vibrationEnabled}
              onChange={(event) => setVibrationEnabled(event.target.checked)}
              className="accent-[#D4AF37]"
            />
            Vibration
          </label>
        </div>

        <p
          aria-live="polite"
          className={`mt-4 min-h-6 font-serif text-lg text-[#D4AF37] transition-opacity ${
            targetCompleted ? "animate-pulse opacity-100" : "opacity-0"
          }`}
        >
          Alhamdulillah, target completed!
        </p>
      </div>

      {isTargetModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsTargetModalOpen(false);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="tasbeeh-target-title"
            onSubmit={saveTarget}
            className="w-full max-w-sm rounded-2xl border border-[#D4AF37]/70 bg-[#F8F1E5] p-6 text-[#064E3B] shadow-2xl"
          >
            <h3 id="tasbeeh-target-title" className="font-serif text-2xl font-semibold">
              Choose your target
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {COMMON_TARGETS.map((commonTarget) => (
                <button
                  key={commonTarget}
                  type="button"
                  onClick={() => setTargetInput(String(commonTarget))}
                  className="rounded-full border border-[#064E3B]/25 px-3 py-1.5 text-sm transition hover:bg-[#064E3B]/10"
                >
                  {commonTarget}
                </button>
              ))}
            </div>
            <label htmlFor="tasbeeh-target" className="mt-4 block text-sm font-semibold">
              Custom target
            </label>
            <input
              id="tasbeeh-target"
              type="number"
              min="1"
              step="1"
              required
              value={targetInput}
              onChange={(event) => setTargetInput(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[#064E3B]/30 bg-white px-3 py-2"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsTargetModalOpen(false)}
                className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-[#064E3B]/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
              >
                Save target
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}
