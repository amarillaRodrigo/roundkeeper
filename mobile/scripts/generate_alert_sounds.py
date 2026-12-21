"""Genera los audios WAV propios de Roundkeeper sin dependencias externas.

Uso (desde mobile/):
    python scripts/generate_alert_sounds.py

Salida:
    assets/sounds/roundkeeper_bell.wav          Campana de boxeo (doble golpe metálico).
    assets/sounds/roundkeeper_ten_seconds.wav   Matraca o clapper de madera: ráfaga corta de clacks
                                                secos al entrar en los últimos 10 segundos del round.

Ambos son WAV PCM de 16 bits, mono, 44,1 kHz, aptos para notificaciones locales de iOS.
"""

from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44_100
OUTPUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "sounds"


def _clamp(value: float) -> float:
    return max(-1.0, min(1.0, value))


def _fade_edges(samples: list[float], fade_in_s: float = 0.002, fade_out_s: float = 0.04) -> None:
    fade_in = max(1, int(SAMPLE_RATE * fade_in_s))
    fade_out = max(1, int(SAMPLE_RATE * fade_out_s))
    for index in range(min(fade_in, len(samples))):
        samples[index] *= index / fade_in
    for index in range(min(fade_out, len(samples))):
        samples[-1 - index] *= index / fade_out


def _write_wav(path: Path, samples: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    frames = b"".join(
        struct.pack("<h", int(round(_clamp(sample) * 32767))) for sample in samples
    )
    with wave.open(str(path), "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SAMPLE_RATE)
        output.writeframes(frames)


def build_bell(duration_s: float = 2.5) -> list[float]:
    """Campana de ring: doble golpe con parciales metálicos inharmónicos y decaimiento."""
    total_samples = int(SAMPLE_RATE * duration_s)
    samples = [0.0] * total_samples
    rng = random.Random(20261221)

    # (frecuencia base Hz, amplitud, tiempo de decaimiento s, desviación de batido Hz)
    partials = [
        (920.0, 1.00, 0.95, 1.6),
        (1840.0, 0.52, 0.72, 2.4),
        (2520.0, 0.34, 0.55, 3.1),
        (2760.0, 0.26, 0.46, 2.2),
        (3745.0, 0.20, 0.34, 4.0),
        (4785.0, 0.12, 0.25, 5.0),
        (6100.0, 0.07, 0.18, 6.0),
    ]
    strikes = [(0.0, 1.0), (0.22, 0.82)]

    for strike_start_s, strike_gain in strikes:
        strike_start = int(strike_start_s * SAMPLE_RATE)
        for frequency, amplitude, decay_s, beat_hz in partials:
            gain = amplitude * strike_gain
            decay_rate = 1.0 / decay_s
            omega_a = 2.0 * math.pi * frequency
            omega_b = 2.0 * math.pi * (frequency + beat_hz)
            for index in range(strike_start, total_samples):
                t = (index - strike_start) / SAMPLE_RATE
                envelope = gain * math.exp(-decay_rate * t)
                if envelope < 1e-4:
                    break
                value = 0.58 * math.sin(omega_a * t) + 0.42 * math.sin(omega_b * t)
                samples[index] += envelope * value

        # Transitorio de impacto (ruido breve) para que el golpe tenga ataque.
        noise_samples = int(SAMPLE_RATE * 0.012)
        for offset in range(noise_samples):
            index = strike_start + offset
            if index >= total_samples:
                break
            t = offset / SAMPLE_RATE
            samples[index] += 0.22 * strike_gain * rng.uniform(-1.0, 1.0) * math.exp(-t / 0.0035)

    peak = max(abs(sample) for sample in samples) or 1.0
    samples = [0.86 * sample / peak for sample in samples]
    _fade_edges(samples)
    return samples


def build_ten_seconds(duration_s: float = 1.0) -> list[float]:
    """Matraca o clapper de madera: ráfaga corta de clacks secos al entrar en los últimos 10 s."""
    total_samples = int(SAMPLE_RATE * duration_s)
    samples = [0.0] * total_samples
    rng = random.Random(20261222)

    # Modos resonantes de dos piezas de madera al chocar: (Hz, amplitud, decaimiento s).
    modes = [
        (560.0, 0.78, 0.052),
        (1160.0, 1.00, 0.044),
        (1910.0, 0.60, 0.030),
        (2830.0, 0.36, 0.019),
        (4100.0, 0.20, 0.011),
    ]
    clacks_per_second = 12.0
    clack_window_s = 0.085
    noise_window_s = 0.006

    clack_start_s = 0.012
    clack_index = 0
    while clack_start_s + clack_window_s <= duration_s:
        clack_start = int(clack_start_s * SAMPLE_RATE)
        pitch = rng.uniform(0.95, 1.05)
        gain = 1.0 if clack_index == 0 else rng.uniform(0.84, 1.0)
        clack_samples = int(SAMPLE_RATE * clack_window_s)

        # Transitorio seco de madera: ruido muy breve suavizado.
        noise_samples = int(SAMPLE_RATE * noise_window_s)
        smoothed = 0.0
        for offset in range(noise_samples):
            index = clack_start + offset
            if index >= total_samples:
                break
            t = offset / SAMPLE_RATE
            smoothed = 0.5 * smoothed + 0.5 * rng.uniform(-1.0, 1.0)
            samples[index] += 0.5 * gain * smoothed * math.exp(-t / 0.0018)

        for frequency, amplitude, decay_s in modes:
            omega = 2.0 * math.pi * frequency * pitch
            decay_rate = 1.0 / decay_s
            for offset in range(clack_samples):
                index = clack_start + offset
                if index >= total_samples:
                    break
                t = offset / SAMPLE_RATE
                envelope = gain * amplitude * math.exp(-decay_rate * t)
                if envelope < 1e-4:
                    break
                attack = min(1.0, t / 0.0006)
                samples[index] += attack * envelope * math.cos(omega * t)

        clack_index += 1
        interval_s = (1.0 / clacks_per_second) * rng.uniform(0.93, 1.07)
        clack_start_s += interval_s

    peak = max(abs(sample) for sample in samples) or 1.0
    samples = [0.82 * sample / peak for sample in samples]
    _fade_edges(samples, fade_in_s=0.001, fade_out_s=0.02)
    return samples


def main() -> None:
    outputs = {
        "roundkeeper_bell.wav": build_bell(),
        "roundkeeper_ten_seconds.wav": build_ten_seconds(),
    }
    for name, samples in outputs.items():
        destination = OUTPUT_DIR / name
        _write_wav(destination, samples)
        print(f"{destination.name}: {len(samples) / SAMPLE_RATE:.2f} s, {len(samples)} muestras")


if __name__ == "__main__":
    main()
