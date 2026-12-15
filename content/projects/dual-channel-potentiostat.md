---
title: "Dual-Channel Potentiostat with Independent Bias Storage"
date: "2026-12-05T12:00:00-08:00"
excerpt: "IBM 180 nm CMOS potentiostat with independent sample-and-hold biases, two continuously active current readouts and shared channel selection. Circuit simulations demonstrate bias retention during multiplexed readout.<br/><img src='/images/projects/dual-channel-potentiostat/architecture.png'>"
collection: projects
tags: [Analog IC Design, CMOS, Biosensors]
---

*Course project: ECE 203, UC San Diego · Fall 2026. Team: Jingbin Lin and Elisabeth Hsu.*

## Project Overview

Electrochemical sensors measure small currents while holding their electrodes at controlled voltages. Different sensors may need different biases, and selecting another readout channel should not disturb those settings. This **two-channel potentiostat in IBM 180 nm CMOS** combines independent analog bias storage with shared programming and output selection.

One DAC programs two sample-and-hold circuits. Each channel retains its own voltage setpoint, while a dedicated transimpedance amplifier (TIA) continuously regulates the working electrode and converts its current into a voltage. An output multiplexer selects which channel an external ADC reads. The results below are **circuit simulations**, not measurements from fabricated silicon.

[Download the final report (PDF)](/files/projects/dual-channel-potentiostat-report.pdf) · [View the full circuit and experiment gallery](/tech-gallery/dual-channel-potentiostat-experiments/)

[![Two-channel architecture with shared DAC programming, independent bias storage, two TIAs and multiplexed ADC readout](/images/projects/dual-channel-potentiostat/architecture.png)](/images/projects/dual-channel-potentiostat/architecture.png)

## Keeping Bias While Switching Channels

The key decision was to keep **both TIAs active**, including the channel that is not being read. Sharing a single TIA would interrupt feedback at the unselected electrode. The storage capacitors retain the bias setpoints; the amplifiers supply the cell current.

- **Independent setpoints:** transmission-gate sample-and-hold circuits store 0.8 V and 1.0 V, establishing approximately −100 mV and +100 mV working-electrode biases relative to the 0.9 V reference.
- **Common reference control:** an operational transconductance amplifier drives the counter electrode to regulate the reference electrode.
- **Retention:** external 100 nF capacitors reduce leakage-related drift and switching disturbance, trading board area and charging time for longer hold time.
- **Current readout:** a 1 MΩ feedback resistor produces a 100 mV change for 100 nA. The DAC and ADC are outside the transistor-level design.

[![Sample-and-hold circuit, channel-switching waveforms and stored-voltage drift from the final report](/images/projects/dual-channel-potentiostat/bias-retention.png)](/images/projects/dual-channel-potentiostat/bias-retention.png)

*Independent setpoints persist during channel selection. The retention experiment used a single programming event without DAC refresh over approximately 60 seconds.*

## Simulation Results

<div role="region" aria-label="Potentiostat simulation results" tabindex="0" style="overflow-x: auto;">

| Measurement | Reported result | Conditions |
| --- | --- | --- |
| Stored-bias drift | Below 0.4 mV over about 60 s | External 100 nF storage capacitors |
| Front-end power | 10.7 µW | Simulated analog front end, 1.8 V supply |
| Current-readout error | Below 0.5 nA at tested points | Uncalibrated channel sweeps |
| CH1 transimpedance at 1 Hz | 0.998911 MΩ | AC simulation |
| CH1 −3 dB bandwidth | 667.42 Hz | 3.94 dB peaking near 417 Hz |
| Input-referred noise | 0.109 nA RMS | Integrated over 0.1–10 Hz |
| Output noise | 0.109 mV RMS | Integrated over 0.1–10 Hz |

</div>

[![Simulated current-to-voltage transfer curves for both channels](/images/projects/dual-channel-potentiostat/current-transfer.png)](/images/projects/dual-channel-potentiostat/current-transfer.png)

*Small offsets become a larger percentage of the reading near zero current. CH1 was tested with positive currents and CH2 with negative currents.*

[![CH1 frequency response and input-referred noise spectrum](/images/projects/dual-channel-potentiostat/frequency-response-noise.png)](/images/projects/dual-channel-potentiostat/frequency-response-noise.png)

The low-frequency noise result depends on the integration band. Across the wider **0.1–667.42 Hz** band, the report gives **5.209 nA input / 6.562 mV output RMS**. The **3.94 dB gain peak** exceeds the revised 1 dB goal, so compensation still needs tuning for the cell load.

## Circuit and Readout Details

The [circuit and experiment gallery](/tech-gallery/dual-channel-potentiostat-experiments/) includes transistor-level schematics, switching and retention waveforms, current-readout error plots, and report figures. The accompanying analysis covers stored-bias drift and proposed current-reference sizing changes. Each figure opens at full resolution.

## What Remains

The design demonstrates independent bias retention and multiplexed current readout in simulation. Layout, temperature characterization, switching-noise analysis and a systematic transistor-sizing comparison remain future work. Output switching spikes and gain peaking also need further improvement before extending the design to more channels.
