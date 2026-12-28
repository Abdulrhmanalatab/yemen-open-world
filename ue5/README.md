# YemenOpenWorldUE5

Separate Unreal Engine 5 migration workspace. Existing Three.js production remains intact.

## Setup
Open `YemenOpenWorld.uproject` in Unreal Engine 5.6, install the matching C++ toolchain, generate project files and compile the Development Editor target. Enable and configure the Pixel Streaming plugin using the matching Epic Pixel Streaming Infrastructure release.

## Browser delivery
Set `VITE_PIXEL_STREAMING_URL` only after deploying a secured signaling service. The web client is a browser shell; it cannot render the UE5 game without the GPU runtime and signaling/WebRTC infrastructure.
