/**
 * The native speech adapter must run on device only.
 * There is no network upload path: transcripts and audio never leave the device.
 */
export const requiresOnDeviceRecognition = true;
