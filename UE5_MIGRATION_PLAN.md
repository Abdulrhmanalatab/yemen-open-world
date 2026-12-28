# Yemen Open World — UE5 Maximum Quality Migration

## Safety boundary
The existing Three.js/Vite game and production branch are preserved. This migration is isolated on `ue5-pixel-streaming`.

## Browser constraint
Unreal Engine 5 has no official native HTML5/WebAssembly export. A browser-delivered UE5 game requires Pixel Streaming: UE5 runs on a GPU server and streams audio/video to the browser via WebRTC. Vercel can host the browser shell, but cannot run the UE5 runtime. A GPU host, signaling/WebRTC infrastructure, TLS and potentially TURN are mandatory.

## Audit
- Current game uses Three.js 0.181 and Vite 7.
- Current build is `node prepare.cjs && vite build`.
- `prepare.cjs` unpacks `bundle.b64` and regenerates the original `src/main.js`; do not edit generated files directly.
- The current production branch is not changed by this migration.

## Target architecture
- UE5 C++ runtime: World Partition, Nanite-ready geometry, Lumen (GPU permitting), Virtual Shadow Maps, TSR and scalable quality tiers.
- Art: original Yemeni architecture and landscapes, modular stone/mud-brick kits, PBR materials, decals, foliage, weather and wear.
- Characters: MetaHuman or properly licensed assets, Control Rig, IK Retargeter, animation blueprints and facial animation.
- Gameplay: modular character controller, interaction/mission systems, StateTree/Behavior Trees, vehicles and persistence.
- Browser: Pixel Streaming client over WebRTC; Vercel hosts only the static frontend.
- Operations: GPU host, signaling service, TURN, TLS, health monitoring and session capacity/cost controls.

## Phases
0. Isolated UE5 project skeleton and browser delivery contract — started in this branch.
1. Generate and compile project in Unreal Editor; validate third-person input and character.
2. Build a playable Yemeni village slice with PBR materials, lighting, one NPC and interactions.
3. Add world streaming, vehicles, missions, NPC behavior and save system.
4. Add cinematic camera, spatial audio, weather and performance profiling.
5. Deploy Pixel Streaming infrastructure; test desktop and Android browsers; production rollout.

## Quality gates
- No benchmark is claimed until measured on the actual GPU host.
- Baseline target: stable 1080p/30fps stream; 60fps only after GPU and bitrate validation.
- Test Chrome/Edge desktop, then Android Chrome; network and codec support affect mobile delivery.
- Use 4K textures only for hero assets; 2K/1K for ordinary assets. Profile Nanite/Lumen per GPU tier.

## Blockers to real UE build/stream
This repository currently has no UE installation, generated project, art assets, motion-capture data, MetaHuman assets or GPU streaming host. The scaffold is not a compiled UE game. Unreal Editor/build tools are not available in the Vercel web build environment.
