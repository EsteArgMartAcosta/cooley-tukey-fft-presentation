/**
 * Discrete Fourier Transform demonstration, with an exact test signal.
 * One second sampled at Fs=64 Hz => N=64. The nonzero positive-frequency
 * bins are 3 Hz and 8 Hz, with one-sided amplitudes 1 and 0.48.
 * In the DFT convention X_k = sum_n x_n exp(-2*pi*i*k*n/N).
 */
export const N = 64;
export const SAMPLE_RATE = 64;
export const COMPONENTS = Object.freeze([{ hz: 3, amplitude: 1 }, { hz: 8, amplitude: 0.48 }]);
export function signal(t) {
  return Math.sin(2 * Math.PI * 3 * t) + 0.48 * Math.sin(2 * Math.PI * 8 * t);
}
export const samples = Float64Array.from({ length: N }, (_, n) => signal(n / SAMPLE_RATE));

export function dft(input, k) {
  const length = input.length;
  if (!Number.isInteger(k) || k < 0 || k >= length) throw new RangeError('Frequency bin out of range');
  let re = 0, im = 0;
  for (let n = 0; n < length; n += 1) {
    const theta = -2 * Math.PI * k * n / length;
    re += input[n] * Math.cos(theta);
    im += input[n] * Math.sin(theta);
  }
  return { re, im, magnitude: Math.hypot(re, im) };
}
export const coefficients = Array.from({ length: N }, (_, k) => dft(samples, k));
export function oneSidedAmplitude(k) {
  if (!Number.isInteger(k) || k < 0 || k > N / 2) throw new RangeError('One-sided frequency bin out of range');
  const weight = (k === 0 || k === N / 2) ? 1 : 2;
  return weight * coefficients[k].magnitude / N;
}

/** Cumulative tip positions for the true complex sum, scaled by 2/N. */
export function phasorPath(k) {
  if (!Number.isInteger(k) || k < 0 || k > N / 2) throw new RangeError('Frequency bin out of range');
  const path = [{ re: 0, im: 0 }];
  let re = 0, im = 0;
  for (let n = 0; n < N; n += 1) {
    const theta = -2 * Math.PI * k * n / N;
    re += (2 / N) * samples[n] * Math.cos(theta);
    im += (2 / N) * samples[n] * Math.sin(theta);
    path.push({ re, im });
  }
  return path;
}
