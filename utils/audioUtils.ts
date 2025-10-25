// FIX: Create content for utils/audioUtils.ts with audio encoding and decoding functions.
// These functions are based on the examples provided in the @google/genai documentation for the Live API.

/**
 * Encodes raw audio bytes (Uint8Array) into a Base64 string.
 * This is used to prepare audio data to be sent to the Gemini API.
 * @param bytes The raw audio data as a Uint8Array.
 * @returns A Base64 encoded string representation of the audio data.
 */
export function encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

/**
 * Decodes a Base64 string into a Uint8Array of raw audio bytes.
 * This is used to process the audio data received from the Gemini API.
 * @param base64 The Base64 encoded audio string.
 * @returns A Uint8Array of the decoded raw audio data.
 */
export function decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

/**
 * Decodes raw PCM audio data into an AudioBuffer that can be played by the Web Audio API.
 * The Gemini Live API returns raw PCM data, not a standard file format, so it needs this custom decoding.
 * @param data The raw PCM audio data as a Uint8Array.
 * @param ctx The AudioContext to create the buffer in.
 * @param sampleRate The sample rate of the audio (e.g., 24000 for Gemini output).
 * @param numChannels The number of audio channels (typically 1 for mono).
 * @returns A Promise that resolves to an AudioBuffer.
 */
export async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    // The raw data is 16-bit PCM, so we create an Int16Array view on the buffer.
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            // Normalize the 16-bit integer value to a float between -1.0 and 1.0.
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}
