interface ToneCheckResult {
  flagged: boolean;
  reason?: string;
}

// Stub — always passes. Week 4 wires in the real Hugging Face Inference API.
async function checkTone(_message: string): Promise<ToneCheckResult> {
  return { flagged: false };
}

export { checkTone };
export type { ToneCheckResult };
