/** Pass parsed records between a scan and its application in the same process. */
export class PreviewCache<T> {
  private readonly entries = new Map<string, {value:T; expires:number}>();

  constructor(private readonly capacity = 200, private readonly ttlMs = 600_000) {}

  put(url: string, value: T) {
    this.entries.delete(url);
    // Never hold the HTML or an unusually large extracted record.
    if (Buffer.byteLength(JSON.stringify(value)) > 32_768) return;
    if (this.entries.size >= this.capacity) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
    this.entries.set(url, {value, expires: Date.now() + this.ttlMs});
  }

  take(url: string): T | undefined {
    const entry = this.entries.get(url);
    this.entries.delete(url);
    return entry && entry.expires > Date.now() ? entry.value : undefined;
  }
}
