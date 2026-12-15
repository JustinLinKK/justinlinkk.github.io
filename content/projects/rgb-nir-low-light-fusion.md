---
title: "Robust RGB–NIR Fusion for Low-Light Object Detection"
date: "2026-12-07T12:00:00-08:00"
excerpt: "Compact learned RGB–IR fusion evaluated across sensor noise and low light, with a frozen fruit detector and TensorRT deployment on Jetson Orin Nano Super.<br/><img src='/images/projects/rgb-nir-low-light-fusion/fused-output.png'>"
collection: projects
tags: [Computer Vision, Deep Learning, Jetson]
---

*Course project: ECE 253 — Digital Image Processing, UC San Diego · Fall 2026. Team: Jingbin Lin, Jinglin Zheng and Yang Zhang.*

## Project Overview

Low-light RGB images lose color and texture, while an infrared-sensitive camera can retain useful structure. Combining the two helps only when the fusion method handles noise and disagreement between the sensors. This project studies that tradeoff through **fruit detection**, image reconstruction and measured Jetson throughput.

We compared a classical filtering pipeline, the original DarkVisionNet (DVN) and a compact learned fusion model on identical inputs. Every output went to the same frozen **YOLO11m** detector for apples, oranges and bananas. The proposed model has approximately **0.79 million parameters** and combines joint input restoration, learned fusion gates and a signal-aware image prior.

My work covered the proposed model, training and camera adaptation, Jetson TensorRT deployment and timing, and the code release. The project was completed with Jinglin Zheng and Yang Zhang.

[GitHub repository and reproduction instructions](https://github.com/JustinLinKK/IR-RGB-Noisy-Fusion) · [Final report (PDF)](/files/projects/rgb-nir-fusion-report.pdf) · [Presentation (PDF)](/files/projects/rgb-nir-fusion-presentation.pdf)

[![Teacher reference, original DVN, classical fusion and proposed model on a poor-light fruit scene with both sensors noisy](/images/projects/rgb-nir-low-light-fusion/poor-light-detection.png)](/images/projects/rgb-nir-low-light-fusion/poor-light-detection.png)

*A poor-light example with both inputs corrupted. Reference panels show the recorded annotations; method panels show detections from the frozen model at confidence 0.25. The reference is a teacher-generated image.*

## How the Fusion Works

The model receives **aligned RGB with three channels and IR with one channel**, normalized to 0–1. It returns one three-channel image at the original resolution. Calibration and registration happen before the network; the network does not estimate camera geometry. It also receives no labels identifying which sensor was corrupted.

[![Released fusion architecture showing joint restoration, separate four-scale encoders, softmax feature gates, the signal-aware prior, a residual decoder and full-resolution detail refinement](/images/projects/rgb-nir-low-light-fusion/network-architecture.png)](/images/projects/rgb-nir-low-light-fusion/network-architecture.png)

*The deployed model follows two paths: learned features predict a correction, while an image-based prior supplies an initial fusion. A final detail branch refines their sum. Teacher and detector supervision below the diagram is used during training; the frozen detector also evaluates the final output.*

### Layer Layout

Here, `H × W` is the input image size. The encoder pads the bottom and right edges to multiples of eight, then the decoder crops its output back to the original dimensions.

<div role="region" aria-label="Proposed fusion network layers" tabindex="0" style="overflow-x: auto;">

| Stage | Layer layout | Function |
| --- | --- | --- |
| Joint restoration | 3 × 3 convolutions, **4 → 24 → 24 → 4**, SiLU activations; middle convolution has dilation 2 | Predict a bounded correction to the concatenated RGB and IR inputs |
| Separate RGB / IR encoders | 3 × 3 stems to 16 channels; **16 / 32 / 64 / 128** channels at full / half / quarter / eighth resolution | Extract sensor-specific detail and wider scene context |
| Residual feature blocks | Two blocks per scale; depthwise 3 × 3, pointwise expansion **C → 2C**, SiLU, projection **2C → C**, learned residual scale | Mix spatial and channel information with a compact parameter count |
| Four fusion gates | Concatenate RGB features, IR features and their absolute difference; 1 × 1 layers produce two softmax weights | Choose the contribution of each sensor at each position and scale |
| Residual decoder | 128-channel bottleneck; bilinear upsampling with fused skip features to **64 → 32 → 16** channels; 3 × 3 output to 3 channels | Reconstruct a correction using both scene context and fine detail |
| Signal-aware prior | Visible brightness / IR blend, color stabilization and an IR-guided filter | Provide an image-based starting point for the learned correction |
| Detail refinement | 3 × 3 convolutions, **10 → 24 → 24 → 3**, SiLU activations | Add a final correction at full image resolution |

</div>

### Restoration and Feature Selection

The restoration front end processes all four input channels together. Its correction is limited by `0.1 × tanh(·)`, added to the observed inputs, then clamped to 0–1. This lets the network adjust corruption before the two encoders while bounding the change made by this first stage.

At each scale, a gate sees both feature tensors and their absolute difference. Softmax produces two nonnegative weights that sum to one, giving `F_fused = w_RGB × F_RGB + w_IR × F_IR`. The gates can vary across the image: a region with useful visible texture need not use the same mixture as a dark region with stronger IR structure. They are **learned feature weights**, not calibrated sensor-confidence probabilities.

The decoder upsamples the coarsest fused representation and combines it with the finer fused features through skip connections. The coarse scales provide context; the skips preserve spatial information needed to reconstruct boundaries and texture.

### The Image Prior and Detail Branch

The prior separates visible brightness from color. Brightness is the maximum RGB channel, as in HSV value. An equal blend of that brightness and IR provides an initial intensity estimate; RGB channel ratios supply color where usable. An IR-guided filter then transfers local structure while smoothing the estimate.

Weak RGB creates a problem: dividing tiny, noisy channel values by brightness can produce unstable color. The signal-aware branch uses a **5 × 5 local RGB mean** and a local fluctuation estimate to reduce chroma toward neutral when visible signal is weak relative to noise. A learned scalar controls this stabilization. This is a signal/noise proxy, not a calibrated measurement of sensor noise, and it cannot recover absent color.

The learned decoder output is added to this prior to form the coarse fusion. The detail branch receives **10 channels**: restored RGB (3), restored IR (1), coarse fusion (3), and RGB minus coarse fusion (3). Its three convolutions predict a final RGB correction. In compact form, `output = prior + decoder residual + detail correction`; inference clips the result to the display range.

## What the Model Learns

Training presents four input cases: original inputs, noisy RGB, noisy IR and noise in both sensors. All four share the **same frozen teacher fusion of the original pair** as their target. The objective therefore asks for a stable output as input corruption changes, rather than treating each noisy pair as a different desired appearance.

The core fidelity loss combines **Charbonnier pixel error + 0.2 × SSIM loss + 0.3 × multiscale edge loss + 0.15 × chroma loss**. Pixel error anchors appearance; SSIM and edge terms preserve structure; chroma loss constrains color. Camera adaptation also uses configured MSE, frozen-detector feature and fruit-box supervision, and distillation from fixed training parents.

Gradients pass through the frozen detector to improve the fusion output, while the detector's weights and running statistics remain unchanged. Camera training blocks update the fusion model; separate tuning blocks select the configuration, and evaluation blocks remain excluded from updates and selection. The teacher is a generated reference, so matching it is distinct from recovering measured noise-free radiance.

The selected release combines 90% of the refined weights with 10% of the public initialization **once, offline**. Deployment runs one fusion network. The unchanged detector then measures whether the fused images preserve useful apple, orange and banana information.

## Classical and DVN Comparisons

The classical pipeline estimates noise separately in each input and applies bilateral filtering, which smooths noise while retaining strong edges. It blends filtered visible HSV value and IR with equal weights, then applies an IR-guided filter with radius 5 and epsilon 10⁻⁶. It has no learned feature gates or residual decoder.

Original DVN supplies the third comparison using its released weights and the same corrupted inputs. It is separate from the frozen POSTECH teacher used to construct reconstruction targets. All three methods feed the same detector so changes in detection performance can be assessed with the detector held fixed.

## Dataset and Evaluation

The collected dataset contains **2,436 RGB–IR pairs**. The final evaluation uses **477 withheld pairs**: 262 fruit pairs for detection and 215 non-fruit pairs for reconstruction. Three lighting levels and four noise cases form a **12-condition benchmark**: normal, poor and no light, each with original inputs, RGB noise, IR noise or both sensors noisy.

<div role="region" aria-label="Fusion detection and throughput comparison" tabindex="0" style="overflow-x: auto;">

| Method | Fruit mAP50, macro mean | Fusion FPS | Fusion + detection FPS |
| --- | ---: | ---: | ---: |
| Classical fusion | 56.7% | 8.16 | 5.89 |
| Original DVN | 55.7% | 1.67 | 1.61 |
| Proposed model | **77.3%** | **13.68** | **10.98** |

</div>

*Results from the final report, release `20261207_0900` (`ee64576`). Detection is averaged over the 12 lighting–noise conditions. Speed is measured on a Jetson Orin Nano Super at 640 × 480, batch size 1, using replayed registered pairs. Acquisition, registration and display are outside the timer.*

The largest combined-artifact result was **95.6% mAP50 in poor light with both sensors noisy**, versus 39.6% for classical fusion and 86.8% for DVN. Camera adaptation improved the proposed model's macro mAP50 from 61.7% to 77.3% with the architecture and detector held fixed.

[![Non-fruit reconstruction comparison across lighting levels when both sensors are noisy](/images/projects/rgb-nir-low-light-fusion/reconstruction-comparison.png)](/images/projects/rgb-nir-low-light-fusion/reconstruction-comparison.png)

*Image-quality scores compare outputs with a fixed teacher fusion inside the validity mask. They measure agreement with that reference, not recovery of measured clean radiance.*

## Jetson Deployment

The deployment uses a TensorRT FP16 fusion engine and a frozen detector, with CPU preparation of the next frame overlapping GPU processing of the current frame. The benchmark retains data-transfer costs inside its timing boundary.

[![Jetson replay pipeline and CPU-GPU scheduling](/images/projects/rgb-nir-low-light-fusion/jetson-pipeline.png)](/images/projects/rgb-nir-low-light-fusion/jetson-pipeline.png)

The measured **10.98 FPS with detection** is a replay result. The project has not demonstrated the original 30 FPS live camera target or measured board energy.

## Failure Cases and Limits

- **Noisy IR can hurt good RGB:** under poor light with IR noise, the proposed model reaches 62.7% mAP50 while raw RGB reaches 82.2%.
- **Missing color remains missing:** the no-light condition uses zero-valued RGB with captured IR. Apples and oranges can remain ambiguous without visible color.
- **The evaluation is within-session:** training and evaluation share rooms, sessions and fruit specimens, with correlated crops and only 22 poor-light fruit pairs. This is not a blind test on new capture sessions.
- **References and noise are proxies:** reconstruction uses teacher images; added noise is simulated and not calibrated to the IR sensor. Fruit annotations were model-assisted and visually reviewed, not human-certified.
- **The camera is IR-sensitive:** its spectral isolation was not verified, so the physical captures should not be interpreted as pure NIR measurements.

The separate [RGB–IR Camera Calibration and Registration Studio](/projects/rgb-ir-camera-calibration/) handles lens geometry, matching and paired capture before fusion.
