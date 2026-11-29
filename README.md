# Cooley–Tukey FFT — Interactive Lecture

A standalone, animated presentation for **Numerical Analysis · IMPA** by **David Esteban Martin Acosta**.

**Live website:** https://esteargmartacosta.github.io/cooley-tukey-fft-presentation/

Independent of the previous `FFTColeyTukey` (FFT Atlas) repository. This site uses plain HTML, CSS, and vanilla JavaScript without a build step.

## Presentation

**Scene 01 — Cover:** restrained serif typography and a full-screen, animated 16-point radix-2 butterfly background.

**Scene 02 — From motion to frequency:** a mathematical visualization of the discrete Fourier transform with four consecutive beats:

1. Observe the continuous signal `s(t) = sin(2π·3t) + 0.48 sin(2π·8t)` for one second.
2. Sample 64 equally spaced values at 64 Hz (`xₙ = s(n/64)`).
3. For selected frequency bin `k`, rotate and accumulate each sample via `exp(-2πikn/N)` in the complex plane.
4. Reveal the one-sided spectrum, with peaks of amplitudes 1.00 at 3 Hz and 0.48 at 8 Hz. Select bins 3 Hz, 8 Hz, or 5 Hz to compare.

The plot uses the direct DFT, not an FFT. It establishes *what* is calculated before later scenes explain *how* Cooley–Tukey accelerates the computation. The complex sum is scaled by `2/N` for visualization and the one-sided amplitude spectrum, with appropriate handling of DC/Nyquist. Real-valued samples yield conjugate frequency pairs.

## Run, verify, and present

Serve the root folder with `python3 -m http.server 8000`, then open http://localhost:8000. Advance using **Right arrow** or **Space**; go back with **Left arrow**. Press **F** for fullscreen, **B** to pause/resume animations. Frequency labels are clickable/tappable. The scene counter displays `01 / 02` and `02 / 02`.

Run mathematical tests with `node tests-dft.mjs`. Tests check sample values, the two amplitude peaks, zero-valued bins, conjugate symmetry, Parseval's identity, and consistency of the phasor construction. GitHub Actions runs these tests and republishes GitHub Pages on each push to `main`.

## Structure

- `index.html` — presentation scenes and semantic mathematical labels
- `assets/styles.css` — academic visual system and responsive layouts
- `assets/app.js` — navigation, scene state, and reveal management
- `assets/butterfly.js` — animated radix-2 butterfly
- `assets/dft-math.js` — DFT numerical core
- `assets/dft-lab.js` — animated signal, samples, phasors, and spectrum
- `tests-dft.mjs` — independent numerical consistency checks
- `.github/workflows/pages.yml` — static publication workflow

No third-party JavaScript dependencies; fonts use online Google Fonts with system fallbacks. This is educational demonstration code, not an official IMPA publication.

## Scene 03 — Why direct evaluation is quadratic

A fully animated, eight-input/eight-output DFT dependency graph highlights each of the 64 terms of the direct transform in order. The currently evaluated coefficient `X_k` and all eight symbolic terms `x_n ω_8^(kn)` update together. For each of the 8 coefficients, the straightforward sum uses 8 complex products and 7 additions: 64 products and 56 additions in total. This demonstrates `Θ(N²)` for straightforward, unoptimized direct evaluation, without implying that every DFT algorithm needs quadratic time. Use the Right/Left arrow keys to advance between coefficient rows, or press **R** to replay the 64-term animation. No extra on-screen buttons.

## Scene 04 — The Cooley–Tukey idea

A conceptual, animated bridge from the dense direct DFT to a structured radix-2 computation. Eight inputs and outputs are shown in two side-by-side graphical representations. Over four visual beats the right-hand side moves from an open question to **even/odd splitting**, **recursive transforms of lengths 4 and 2**, and a **three-stage eight-point butterfly** with bit-reversed input indices. The Fourier transform is unchanged; only its computation is reorganized. A small final note contrasts the direct quadratic cost with the radix-2 (O(N\log N)) complexity. No proof is claimed here; the algebra follows in the next scene.

The palette matches the preceding dark-green scenes. The scene animates without visible buttons, supports Right/Left to advance or rewind and **R** to replay, and presents zoomed stage views on small screens. The animated diagram is implemented in `assets/scene04-v1.js` and `assets/scene04-v1.css`.


## Scene 04 — From quadratic work to recursive structure

A full-screen, six-beat animated transition from a dense DFT dependency network to even/odd grouping and a radix-2 recursion tree labelled N, N/2, N/4 and N/8. The design uses two color families for the branches and stays in the dark-green academic presentation style. All on-screen labels are in English. No numerical experiments or UI buttons are used. The sequence plays automatically, Right/Left move by beat, **R** replays it, **F** toggles fullscreen, and **B** pauses motion. The summary O(N log₂ N) assumes a radix-2 size and O(N) combining work per level.


## Scene 05 — The discrete Fourier transform as a linear map

Six seamless mathematical beats, styled to match the forest-green narrative, with native MathML (no math-rendering CDN). The sequence reveals x∈ℂᴺ, Fₙ:ℂᴺ→ℂᴺ, the full symbolic N×N Fourier matrix, ωₙ=e^(−2πi/N), the nonzero/unit-magnitude entry property, and a precise four-point matrix-vector example. In the last beat, the highlighted row and its explicit computation advance one at a time. All text is English. Arrow keys reveal or reverse steps; R restarts and B pauses. Native MathML provides selectable mathematical content. Existing scenes remain unchanged.


## Scene 06 — Unit circle, Fourier modes, and sixteen-sample spectrum

An animated, single-screen sequence with seven keyboard-controlled beats: the roots of unity on the complex unit circle; the positive-exponent mode vectors v_k; the Hermitian inner product X_k=⟨v_k,x⟩ and the negative-exponent DFT; geometric cancellation for orthogonality; the real sixteen-sample signal cos(2π·3n/16)+0.45 cos(2π·5n/16); its Euler exponential decomposition; and the exact four spectral peaks X3=X13=8, X5=X11=3.6. The circle and the plotted data are generated mathematically by JavaScript; they are not screenshot images. Original scenes and their interactive controls are preserved. All rendered text is in English; requested legacy 2.1–2.2 and 'Roots, modes, and Fourier coordinates' headings are absent.


## Scene 07 — Fourier mathematics, sections 3.1–3.6

Twenty keyboard-stepped proof moments follow the full handwritten derivations: Euler/roots of unity and periodicity, the finite geometric-series lemma, sums of roots, the entry-by-entry proof F_N*F_N=NI, the inverse F_N^{-1}=F_N*/N, the normalized unitary matrix U_N=F_N/sqrt(N), Parseval, and the orthogonal Fourier basis with coefficient X_k/N. Each beat has native MathML and a mathematically meaningful illustration (unit circle, cancelling phasors, matrix diagonalization, inversion, norm conservation and wave modes). Use Left/Right to move between proof steps, R to replay and B to pause illustration motion. The slide is titled Mathematical Foundations, with six chapter cues; no separate UI buttons.


## Scene 08 — General mixed-radix Cooley–Tukey, 12 = 3 × 4

Twenty-five arrow-key proof steps in one responsive dark-green scene. Covers the 3-by-4 input rearrangement, the unique quotient/remainder representation (without a lengthy lemma proof), the permutation P, the distinction from iterative radix-2 bit reversal, complete expansion and simplification of (a+N₁b)(c+N₂d), the full DFT double sum, three length-4 DFTs, twiddle corrections, four length-3 DFTs, Kronecker-product blocks, and entrywise verification of F₁₂=(F₃⊗I₄)D(I₃⊗F₄)P. All mathematical equations are native MathML produced by a local TeX compiler; the published page has no runtime math-rendering dependency. Keyboard: Left/Right proof steps, R restart, F fullscreen, B toggle movement. No new visible UI buttons. The exact factorization, permutation and bit-reversal distinction are independently regression-tested in tests-cooley-general.mjs.


## Scene 09 — Polynomial evaluation and radix-2 split (sections 6.1–6.3)

Eighteen keyboard-stepped, algebraically exact moments in one dark-green animated scene. The unit circle is drawn dynamically, with N=8 as a visual illustration of symbolic N. First, p(z)=Σxₙzⁿ and p(ωₙᵏ)=Xₖ; then the exhaustive even/odd grouping p(z)=E(z²)+zO(z²) and p(−z)=E(z²)−zO(z²); finally squaring, half-turn and opposite-root identities for N=2M, culminating in the paired formulas Xₖ=E(ωₘᵏ)+ωₙᵏO(ωₘᵏ), Xₖ₊ₘ=E(ωₘᵏ)−ωₙᵏO(ωₘᵏ). Animations deliberately stop short of proving the butterfly of section 7. All formulas precompiled to native MathML; no runtime math CDN. Left/Right advances and reverses; R replays and B toggles background motion. Tests check the polynomial DFT and both output identities across several sizes. Presenter corrected to **David Esteban Martin Acosta**.


## Scene 10 — Radix-2 butterfly (7.1–7.3)

An immersive 21-step animation that follows the mathematical study notes, deriving the butterfly directly from the DFT sum: even/odd split, length-M sums Eₖ and Oₖ, periodicity and the crucial negative sign in the second output, then the N=8,k=1 example, the 2×2 matrix B(w)=[[1,w],[1,−w]], and exact inverse a=(y₀+y₁)/2, b=conj(w)(y₀−y₁)/2. The diagram animates both crossing paths, shared twiddle rotation, two outputs and a reverse information flow. English typography, native MathML, no external math-rendering dependency, existing scenes intact. Left/Right steps; R replay, B pause motion, F fullscreen. Regression tests verify the formulas for N=2,4,8,16,32 and several complex phases.


## Scene 11 — Bit reversal, iterative FFT, and operation count

Eighteen interactive proof beats with native SVG animations (no image assets): the exact N=8 recursive even/odd index tree and permutation 0,4,2,6,1,5,3,7; explicit binary-digit reversal; the complete three-stage DIT butterfly network (L=2,4,8), N/2 butterflies per stage, exact complex-product/addition counts, and the recurrence T(N)=2T(N/2)+cN. The recurrence is solved by the work-per-level method: at level j there are 2ʲ subproblems of size N/2ʲ, each costing cN/2ʲ to combine, so the level costs cN. Halving until N/2ᵐ=1 gives m=log₂N internal levels. Total cost is therefore T(N)=cNlog₂N=Θ(NlogN). No large top or bottom slogan/banner from the design references. Left/Right advances, R resets, F fullscreen, B toggles motion. Mathematical tests compare the actual iterative FFT with the direct DFT, verify the bit-reversal indexing, complex operation counts, impulse spectrum, and recurrence.


## Scenes 12–14 — Heat diffusion, Fourier solution, and numerical analysis

Three integrated, keyboard-controlled, full-screen animated scenes (English, no external images):

1. **Heat in motion** — periodic \(u_t=u_{xx}\) on \(0\le x<2\pi\), initial condition \(f(x)=2+\cos x+\tfrac12\cos(4x)\). A responsive temperature chart and color-coded periodic rod show the evolution while the amplitudes of the two cosine modes update. 64 sampling points appear explicitly.
2. **Solve in frequencies** — the second derivative multiplies a Fourier mode by \(-k^2\), so \(c_k(t)=e^{-k^2t}c_k(0)\). Genuine radix-2 FFT, mode-wise exponential multiplication, and inverse FFT reconstruct each sampled temperature profile. The spectrum is labeled as *one-sided cosine amplitudes* (not raw FFT coefficients).
3. **Speed and accuracy** — compare exact arithmetic counts for one forward transform: direct DFT \(N^2\) complex multiplications versus radix-2 \(\tfrac N2\log_2 N\) butterfly multiplications, including trivial factors. At \(N=64\), these are 4096 vs 192; at \(N=256\), 65536 vs 1024. No unmeasured runtime claims. Independently, compare the reconstructed Fourier spectral solution against the known exact heat solution and a second-order centered-difference spatial discretization integrated *exactly in time*. The example resolves the only nonzero Fourier modes already for \(N\ge16\), hence the Fourier spectral error is near rounding precision; the finite-difference error decreases like \(O(h^2)\).

For each scene, **← →** advances or reverses mathematical beats, **R** restarts the scene, **F** toggles fullscreen, and **B** toggles animated transitions. Links: \`#heat-problem\`, \`#heat-fourier\`, \`#heat-analysis\`. The existing 11 scenes and presenter name remain intact.

The heat-application tests run in the GitHub Pages workflow as \`node tests-heat-application.mjs\` and check FFT vs direct DFT, inverse reconstruction, exact heat evolution at sample points, mean conservation, and finite-difference convergence. The periodic/smooth/resolved-data assumptions are essential; FFT accelerates transforms but is not itself a guarantee of spatial accuracy.


## Scenes 15–16 — Limits, synthesis and final thanks

- **Scene 15 · Fast—but under what conditions?** Six animated beats distinguish the exact DFT identity and radix-2 constraints from sampling assumptions, aliasing, spectral/discretization errors and actual runtimes. A true identity is visualized at N=16: sin(x_j) = sin(17 x_j) for x_j = 2πj/16, even though the continuous functions differ.
- **Scene 16 · From a sum to a solver.** A final animated synthesis progresses from dense DFT to reversible butterfly stages, Θ(N log N) complexity and the spectral heat equation application, before a clean final **Thank you.** with the presenter's full name.

The English scenes preserve the global controls: Left/Right navigate, R replays, F toggles fullscreen and B toggles animated motion. Direct anchors: #fft-limitations and #fft-conclusion.

The GitHub Pages workflow runs tests-finale.mjs to verify HTML structure, integration into navigation, aliasing, operation counts and the final thanks transition, alongside the preceding mathematical and heat-equation tests.
