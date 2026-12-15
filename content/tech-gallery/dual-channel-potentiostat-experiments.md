---
title: "Dual-Channel Potentiostat: Circuits and Experiments"
date: "2026-12-05T12:00:00-08:00"
excerpt: "Circuit schematics, simulation results and design analysis for an IBM 180 nm potentiostat with independent bias storage. Developed for ECE 203.<br/><img src='/images/projects/dual-channel-potentiostat/architecture.png'>"
collection: tech-gallery
---

*Course project: ECE 203, UC San Diego · Fall 2026. Team: Jingbin Lin and Elisabeth Hsu.*

Circuit schematics and simulation results document the bias-storage, electrode-control and readout stages. The analysis below summarizes the retention measurements and proposed current-reference modifications. Figures open at full resolution.

[Read the project overview and results](/projects/dual-channel-potentiostat/) · [Download the final report (PDF)](/files/projects/dual-channel-potentiostat-report.pdf)

The architecture above combines shared DAC programming, independent bias storage, two continuously active TIAs and multiplexed output selection. [Open the architecture at full resolution](/images/projects/dual-channel-potentiostat/architecture.png).

## Circuit Schematics

The amplifier, sample-and-hold circuits and output multiplexer form the analog front end. The cell model provides two working-electrode branches for simulation.

<div class="project-image-grid">
  <figure><a href="/images/projects/dual-channel-potentiostat/ota-schematic.png"><img src="/images/projects/dual-channel-potentiostat/ota-schematic.png" alt="Transistor-level operational transconductance amplifier schematic" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>OTA core used for electrode regulation.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/tia-schematic.png"><img src="/images/projects/dual-channel-potentiostat/tia-schematic.png" alt="Transimpedance amplifier with resistive and capacitive feedback" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>TIA for continuous electrode feedback and current-to-voltage conversion.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/bias-storage.png"><img src="/images/projects/dual-channel-potentiostat/bias-storage.png" alt="Transmission-gate sample-and-hold bias storage schematic" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Independent sample-and-hold bias storage.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/readout-multiplexer.png"><img src="/images/projects/dual-channel-potentiostat/readout-multiplexer.png" alt="Two-channel analog output multiplexer schematic" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Output selection while both TIAs remain active.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/cell-model.png"><img src="/images/projects/dual-channel-potentiostat/cell-model.png" alt="Equivalent electrochemical cell circuit with two working-electrode branches" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Equivalent electrochemical cell used in the simulations.</figcaption></figure>
</div>

## Bias Circuit Development

The current-reference schematics show the startup network, bias branches and transistor dimensions used during circuit development.

<div class="project-image-grid">
  <figure><a href="/images/projects/dual-channel-potentiostat/bias-circuit-device-sizing.png"><img src="/images/projects/dual-channel-potentiostat/bias-circuit-device-sizing.png" alt="Bias circuit schematic with transistor dimensions annotated" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Bias-circuit development: annotated device sizing.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/bias-circuit-schematic.png"><img src="/images/projects/dual-channel-potentiostat/bias-circuit-schematic.png" alt="Alternate schematic view of the transistor-level bias circuit" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Companion schematic view of the bias circuit.</figcaption></figure>
</div>

### Proposed 100 nA Current Sink

An additional NMOS device, TN4, mirrors the diode-connected reference transistor TN2. Both gates connect to the reference bias node; their source and bulk terminals connect to ground. TN4's drain provides the current-sink output. Equal width-to-length ratios establish a nominal 1:1 mirror, with 100 nA as the design target. The output current still depends on the operating point and available drain voltage.

### Proposed Transistor-Sizing Comparison

The candidate dimensions double both width and length while preserving each device's W/L ratio. They define a follow-up sizing comparison; the project did not complete a systematic evaluation of these changes.

<div role="region" aria-label="Proposed current-reference transistor dimensions" tabindex="0" style="overflow-x: auto;">

| Transistor | Reference W/L (µm/µm) | Candidate W/L (µm/µm) |
| --- | ---: | ---: |
| TN2 — reference NMOS | 2 / 2 | 4 / 4 |
| TN4 — proposed output NMOS | 2 / 2 | 4 / 4 |
| TN1 — NMOS above R₀ | 8 / 2 | 16 / 4 |

</div>

Any comparison must check the operating current, output-voltage range, startup behavior, noise and settling time under the same circuit conditions. The dimensions also require verification against the IBM 180 nm process design rules.

## Experiment 1: Bias Storage and Channel Switching

Raw simulator captures show stored setpoints, electrode regulation and output selection. The selected output changes channels while the working electrodes retain their individual bias settings.

<div class="project-image-grid">
  <figure><a href="/images/projects/dual-channel-potentiostat/bias-storage-waveforms.png"><img src="/images/projects/dual-channel-potentiostat/bias-storage-waveforms.png" alt="Simulator waveforms showing two held bias voltages and the switching DAC input" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Stored 0.8 V and 1.0 V setpoints with the shared DAC programming waveform.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/electrode-regulation-waveforms.png"><img src="/images/projects/dual-channel-potentiostat/electrode-regulation-waveforms.png" alt="Reference and working-electrode voltages during channel switching" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Working-electrode regulation around a 0.9 V reference.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/channel-selection-waveforms.png"><img src="/images/projects/dual-channel-potentiostat/channel-selection-waveforms.png" alt="Multiplexed output switching between channels with visible switching spikes" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Multiplexed output selection, including switching transients.</figcaption></figure>
</div>

## Experiment 2: Bias Retention

The hold-time simulation uses 100 nF storage capacitors and a single programming event, followed by approximately 60 seconds without DAC refresh. Cursor readings at 1.884 s and 58.951 s give the following endpoint changes.

<div class="project-image-grid">
  <figure><a href="/images/projects/dual-channel-potentiostat/bias-retention-waveforms.png"><img src="/images/projects/dual-channel-potentiostat/bias-retention-waveforms.png" alt="Raw 60-second simulation traces for both stored bias voltages" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Long-duration retention waveforms using external 100 nF storage capacitors.</figcaption></figure>
</div>

<div role="region" aria-label="Simulated stored-bias drift over 57.07 seconds" tabindex="0" style="overflow-x: auto;">

| Quantity | 0.8 V channel | 1.0 V channel |
| --- | ---: | ---: |
| Voltage at 1.884 s | 800.0107 mV | 999.9931 mV |
| Voltage at 58.951 s | 800.3526 mV | 999.6514 mV |
| Voltage change | +0.3419 mV | −0.3417 mV |
| Average drift rate | +5.99 µV/s | −5.99 µV/s |

</div>

For a hold capacitance of 100 nF, the endpoint drift corresponds to an equivalent average net current magnitude:

<p><em>I</em><sub>eq</sub> = <em>C</em><sub>H</sub> × |Δ<em>V</em>| / Δ<em>t</em> ≈ 100 nF × 0.342 mV / 57.07 s ≈ <strong>0.60 pA</strong>.</p>

This estimate describes net charging or discharging of the storage capacitor. It does not isolate transistor leakage from other contributions, such as switching-induced charge transfer. Both endpoint changes are below 0.4 mV; endpoint readings alone do not establish the maximum deviation throughout the hold interval.

## Experiment 3: Current Readout

The current sweeps characterize both channels and the shared output. CH1 uses positive currents and CH2 uses negative currents; relative error increases near zero current because of small offsets.

<div class="project-image-grid">
  <figure><a href="/images/projects/dual-channel-potentiostat/current-transfer.png"><img src="/images/projects/dual-channel-potentiostat/current-transfer.png" alt="CH1 and CH2 current-to-voltage transfer curves and fitted residuals" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Current-to-voltage transfer curves and fit residuals for both channels.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/current-error.png"><img src="/images/projects/dual-channel-potentiostat/current-error.png" alt="Absolute and relative uncalibrated current-readout error plots" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Uncalibrated absolute error and relative error near zero current.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/multiplexer-verification.png"><img src="/images/projects/dual-channel-potentiostat/multiplexer-verification.png" alt="Selected-channel output waveform and multiplexer tracking error" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Selected-channel output and multiplexer tracking error.</figcaption></figure>
</div>

## Experiments 4 and 5: Frequency Response and Noise

[![CH1 transimpedance frequency response and input-referred current-noise spectrum](/images/projects/dual-channel-potentiostat/frequency-response-noise.png)](/images/projects/dual-channel-potentiostat/frequency-response-noise.png)

*The noise summary reports separate integration bands. Gain peaking remains visible in the frequency response and requires further compensation tuning.*

## Final Report Figures

These two composite figures summarize the circuit and bias-retention results for the report.

<div class="project-image-grid">
  <figure><a href="/images/projects/dual-channel-potentiostat/amplifier-and-bias.png"><img src="/images/projects/dual-channel-potentiostat/amplifier-and-bias.png" alt="Final report figure showing amplifier and current-reference circuits" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Amplifier and current-reference circuits from the final report.</figcaption></figure>
  <figure><a href="/images/projects/dual-channel-potentiostat/bias-retention.png"><img src="/images/projects/dual-channel-potentiostat/bias-retention.png" alt="Final report figure combining sample-and-hold design, channel switching and bias retention" loading="lazy" style="width: 100%; height: 240px; margin: 0; object-fit: contain;"></a><figcaption>Sample-and-hold design, channel switching and 60-second retention summary.</figcaption></figure>
</div>

## Background Reference

[![Grounded-working-electrode potentiostat design reference shared during project discussion](/images/projects/dual-channel-potentiostat/potentiostat-design-reference.png)](/images/projects/dual-channel-potentiostat/potentiostat-design-reference.png)

*Background slide shared during our design discussion. This is reference material, separate from the team's circuit schematics and simulation results above.*

[Return to the project overview](/projects/dual-channel-potentiostat/) · [Read the final report (PDF)](/files/projects/dual-channel-potentiostat-report.pdf)
