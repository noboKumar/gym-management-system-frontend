export type ScannerStatus =
  | "stopped"
  | "starting"
  | "scanning"
  | "processing"
  | "error";

const GYM_QR_TOKEN_REGEX = /^ihf_qr_[A-Za-z0-9_-]{16,}$/;
const EMBEDDED_GYM_QR_REGEX = /ihf_qr_[A-Za-z0-9_-]{16,}/;

export function normalizeGymQrPayload(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (GYM_QR_TOKEN_REGEX.test(trimmed)) {
    return trimmed;
  }
  // Support URL-encoded or query-wrapped QR strings if ever present
  const match = trimmed.match(EMBEDDED_GYM_QR_REGEX);
  return match ? match[0] : null;
}

export function isValidGymQrPayload(raw: string): boolean {
  return normalizeGymQrPayload(raw) !== null;
}

export class ScanLockController {
  private locked = false;
  private lastToken: string | null = null;
  private lastCompletedAt = 0;
  private readonly sameTokenCooldownMs: number;
  private readonly globalCooldownMs: number;
  private readonly tokenSuppressUntil = new Map<string, number>();

  constructor(options?: {
    sameTokenCooldownMs?: number;
    globalCooldownMs?: number;
  }) {
    this.sameTokenCooldownMs = options?.sameTokenCooldownMs ?? 3500;
    this.globalCooldownMs = options?.globalCooldownMs ?? 600;
  }

  public tryAcquire(token: string, now = Date.now()): boolean {
    if (this.locked) {
      return false;
    }
    if (now - this.lastCompletedAt < this.globalCooldownMs) {
      return false;
    }
    const suppressedUntil = this.tokenSuppressUntil.get(token);
    if (suppressedUntil && now < suppressedUntil) {
      return false;
    }
    if (
      this.lastToken === token &&
      now - this.lastCompletedAt < this.sameTokenCooldownMs
    ) {
      return false;
    }
    this.locked = true;
    return true;
  }

  public suppressTokenFor(token: string, durationMs: number, now = Date.now()): void {
    this.tokenSuppressUntil.set(token, now + durationMs);
  }

  public clearTokenSuppression(token: string): void {
    this.tokenSuppressUntil.delete(token);
  }

  public release(token: string, now = Date.now()): void {
    this.lastToken = token;
    this.lastCompletedAt = now;
    this.locked = false;
  }

  public reset(): void {
    this.locked = false;
    this.lastToken = null;
    this.lastCompletedAt = 0;
    this.tokenSuppressUntil.clear();
  }

  public isLocked(): boolean {
    return this.locked;
  }
}
