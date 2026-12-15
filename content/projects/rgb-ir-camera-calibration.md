---
title: "RGB–IR Camera Calibration and Registration Studio"
date: "2026-12-05T12:00:00-08:00"
excerpt: "Checkerboard calibration and dense registration align RGB and IR observations across scene depths. An outdoor pair demonstrates the result with independently checked landmarks.<br/><img src='/images/projects/rgb-ir-camera-calibration/validated-outdoor-rgb.png'>"
collection: projects
tags: [Computer Vision, OpenCV, Camera Calibration]
---

*Companion tooling developed for the ECE 253 RGB–IR capture workflow · November–December 2026.*

## Project Overview

Two cameras do not see the same scene from exactly the same position. Their lenses distort differently, and nearby objects shift more than distant ones. This standalone tool turns frames from a **Logitech C920 RGB camera** and an **OV2710 IR-sensitive camera** into paired images with a common framing for later fusion.

The live capture workflow combines checkerboard calibration with two registration modes: **a fixed working plane**, and **estimated midpoint stereo registration for scenes with depth variation**. A portable Windows application provides camera identification, separate RGB and IR views, paired photo capture and video recording. Offline dataset preparation also uses **pretrained dense correspondence** to register selected captures. This stage estimates sampling coordinates; image fusion is a separate project.

## Camera Setup

<figure style="margin: 1.5rem auto; max-width: 32rem;">
  <a href="/images/projects/rgb-ir-camera-calibration/camera-rig.jpg"><img src="/images/projects/rgb-ir-camera-calibration/camera-rig.jpg" alt="Tripod-mounted camera pair with the upper webcam labeled in orange and the lower IR camera labeled in blue" style="width: 100%; height: auto; margin: 0;"></a>
  <figcaption>The capture rig: RGB webcam above the IR camera on a shared tripod mount.</figcaption>
</figure>

The vertical separation lets the cameras observe the scene from different viewpoints. Calibration estimates that relative position; registration must also account for scene depth. A transform fitted to one plane cannot simultaneously align objects at other depths.

## Outdoor RGB–IR Registration Example

<div class="project-image-grid">
  <figure><a href="/images/projects/rgb-ir-camera-calibration/validated-outdoor-rgb.png"><img src="/images/projects/rgb-ir-camera-calibration/validated-outdoor-rgb.png" alt="RGB view of outdoor bins, a white column, rocks and a building entrance" style="width: 100%; height: auto; margin: 0;"></a><figcaption>RGB reference view.</figcaption></figure>
  <figure><a href="/images/projects/rgb-ir-camera-calibration/validated-outdoor-ir.png"><img src="/images/projects/rgb-ir-camera-calibration/validated-outdoor-ir.png" alt="IR view registered to the RGB positions of the bins, column and building entrance" style="width: 100%; height: auto; margin: 0;"></a><figcaption>IR observation sampled into the RGB coordinates.</figcaption></figure>
</div>

*Recorded November 29, 2026; exported at 320 × 240 using a frozen RoMaV2 dense sampling map. The images preserve the captured scene, with geometric resampling and 2× area reduction. No denoising or generated texture is applied.*

The bin outlines, column and entrance provide landmarks at different depths. **65 independent SIFT correspondences** check the saved map: **0.41 px median error and 1.27 px at the 95th percentile**, measured at the exported resolution. These coordinates were excluded from model fitting but used to select the crop, so the numbers describe this accepted example rather than an unbiased benchmark. Residual error remains; the result is not a claim of exact pixel correspondence everywhere.

<details>
<summary>Inspect the RGB–IR overlay</summary>

<figure style="margin: 1.5rem auto; max-width: 32rem;">
  <a href="/images/projects/rgb-ir-camera-calibration/validated-outdoor-overlay.png"><img src="/images/projects/rgb-ir-camera-calibration/validated-outdoor-overlay.png" alt="Equal-weight overlay of the registered outdoor RGB and IR views for inspecting object boundaries" loading="lazy" style="width: 100%; height: auto; margin: 0;"></a>
  <figcaption>A 50/50 blend for visual inspection. Compare the bin seams, column edges and entrance sign. This diagnostic overlay is not a fusion-model output.</figcaption>
</figure>

</details>

## Calibration: Learning the Camera Geometry

Calibration estimates lens and camera-position parameters from known checkerboard corners. It is a numerical fit, separate from the learned image-fusion model.

1. **Collect diverse stationary poses.** Detect the board in both cameras, refine the corner locations and retain poses across the image and at different distances and tilts. The collector checks focus, frame freshness and pose diversity. The December setup uses 9 × 6 inner corners with 25 mm squares.
2. **Fit the lenses.** Each camera gets its own intrinsic matrix, containing focal lengths and optical center, plus distortion coefficients. The December calibration fits three radial and two tangential coefficients. A joint stereo refinement estimates the rotation and translation between the cameras: `X_IR = R × X_RGB + T`.
3. **Validate on held-out poses.** Twenty board poses fit the December model; five other poses check epipolar alignment. This checks whether corresponding corners fall on the same rectified search line, rather than assuming a small training error implies correct alignment everywhere.
4. **Precompute sampling maps.** Each output pixel stores the source coordinate to sample from each camera. The runtime applies these maps with bilinear interpolation instead of solving the calibration again for every frame.

The cameras have a predominantly vertical baseline. Stereo rectification removes lens distortion and aligns the search direction, but objects at different depths still have different **disparities**, or positional offsets. The next stage must account for those offsets.

## Working-Plane Registration

For a fixed capture area, a checkerboard at the intended object position defines a projective transform, or **homography**, from undistorted IR coordinates into the RGB camera view. Table and Floor presets store different transforms because they represent different depths.

The implementation combines the inverse homography and each lens model into sampling maps. RGB is undistorted into its own camera coordinates; IR is sampled into those same coordinates. Combining the operations avoids repeatedly resampling the image. The full output remains 1280 × 720, and a geometric validity mask removes pixels that fall outside either source image or pass through invalid lens mappings. The app checks that a preset belongs to the installed calibration before applying it.

## Dense Stereo and the Virtual Midpoint

The optional midpoint mode estimates a spatially varying displacement instead of assuming one working plane. Its pipeline is **local contrast normalization → stereo matching → consistency filtering → midpoint warping**.

Both rectified images are converted to grayscale and processed with CLAHE, which improves local contrast. Matching runs at half resolution to reduce work. A 90° rotation turns the vertical camera baseline into the horizontal search direction expected by OpenCV's **StereoSGBM** matcher. SGBM compares 5 × 5 neighborhoods across 96 candidate disparities and penalizes abrupt changes to favor a coherent displacement field.

A reverse matcher and weighted least-squares filter check correspondence in both directions and smooth the result while preserving image edges. Confident positive disparities seed edge-guided interpolation for a continuous preview. Interpolated regions remain untrusted in the saved confidence mask; if too few seeds survive, registration is marked unavailable.

The midpoint warp moves both observations halfway toward a virtual camera between the physical cameras. For vertical disparity `d`, a corresponding point satisfies `y_IR = y_RGB − d`, and its midpoint is `y_mid = y_RGB − d / 2`. Because disparity varies across the image, the implementation iteratively solves the inverse sampling map, then checks image bounds, inversion residual and local stretching. Both views receive the same border crop. The **hide uncertain** option blacks out unsupported pixels in both outputs.

This mode is useful for exploring depth variation, but cross-spectral matching can fail where visible and IR textures differ. The outdoor example uses the offline dense-correspondence route below.

## Learned Dense Correspondence for Offline Registration

The outdoor pair uses **RoMaV2 2.0.1 in its precise setting**, with pretrained weights kept fixed. It estimates a separate IR sampling coordinate for each RGB output location, allowing the displacement to vary across depth boundaries.

1. **Extract descriptors.** A DINOv3 vision transformer produces feature grids for both rectified observations. These descriptors give the matcher more context than raw brightness comparisons.
2. **Estimate correspondence.** Global feature similarities and a multiview transformer feed a dense prediction head, which estimates matching coordinates and overlap confidence in both directions.
3. **Refine the map.** Convolutional refinement stages combine local feature correlation with the current displacement estimate, refining the sampling field from coarse to fine resolution.
4. **Check and render.** Forward/reverse consistency, local stretching and image bounds expose unreliable regions. The accepted map is composed with the lens mapping, then samples the original IR intensities. RGB and IR receive the same crop and output scale.

Model confidence alone does not certify alignment. The dataset separately checks fitting-excluded landmarks and inspects native-resolution overlays and object boundaries. A geometric support mask marks valid sampling; it does not guarantee correspondence at every pixel. Small unsupported border regions remain visible in the exported example.

## Validation and Calibration Diagnosis

<div role="region" aria-label="Calibration and registration validation" tabindex="0" style="overflow-x: auto;">

| Check | Result | Interpretation |
| --- | --- | --- |
| December stereo rectification, five held-out poses | 0.49 px median; 1.30 px at the 95th percentile | Cross-epipolar error; depth disparity remains |
| Table-plane fit, 40 corners | 0.124 px median; 0.240 px at the 95th percentile | Fit to the selected working plane |
| Table plane, 14 reserved corners | 0.129 px median; 0.355 px at the 95th percentile | Corners excluded from fitting |
| Table plane, separate 54-corner capture | 0.123 px median; 0.313 px at the 95th percentile | Additional stationary board check at the same plane |
| November outdoor pair, 65 independent landmarks | 0.41 px median; 1.27 px at the 95th percentile | Reproduced from the saved dense map, at 320 × 240 export resolution; crop-selection check |

</div>

Small board errors do not guarantee matching on curved surfaces or the background. The working-plane preset explicitly records that other depths and occlusions remain unaligned. The outdoor example uses its own November calibration and dense map, separately from the December board measurements.

An earlier November session also exposed why calibration diagnosis matters: glare caused a row-offset IR corner detection, and the original lens model fit poorly. Excluding that pair and fitting a pinhole-RGB / angular-IR hybrid recovered 29 saved views, with 0.183 px joint RMS and 0.112 / 0.432 px median / 95th-percentile held-out rectification error. Those results describe the earlier setup, separately from the December table calibration above.

[![Equal-scale comparison of original and corrected errors from the earlier November calibration investigation](/images/projects/rgb-ir-camera-calibration/calibration-validation.png)](/images/projects/rgb-ir-camera-calibration/calibration-validation.png)

## Capture Studio

- **Camera identification:** Windows USB hardware IDs resolve the calibrated RGB and IR devices without assuming fixed camera indices. Missing or ambiguous devices disable capture.
- **Paired output:** photos save RGB and IR images with capture metadata and a calibration fingerprint. Working-plane output includes geometric validity; midpoint output includes match confidence and estimated disparity. Original camera frames can be retained alongside them.
- **Recording:** matching video dimensions and frame counts, per-frame timing records and an optional confidence video support later dataset inspection.
- **Uncertainty control:** an option hides uncertain matches in both views. Alignment controls are locked during recording to keep the output dimensions consistent.
- **Shared framing:** working-plane capture preserves the 1280 × 720 RGB view; dataset export crops the two registered views together. Rectified and midpoint modes use their own shared crops.

## Limits and Relationship to Fusion

The USB cameras are not hardware-synchronized. Host-arrival timestamps cannot guarantee simultaneous exposures, so motion can break correspondence. Textureless areas, occlusions and very dark RGB also remain difficult. Calibration is tied to the rigid mount, lens focus, zoom and resolution, and outer-edge geometry still needs an independent capture-session check.

This project supplies geometrically matched observations and exposes uncertainty. The separate [Robust RGB–NIR Fusion for Low-Light Object Detection](/projects/rgb-nir-low-light-fusion/) project studies how to combine those observations into an image that supports detection.
