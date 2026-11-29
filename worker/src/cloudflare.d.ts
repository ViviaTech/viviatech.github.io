/** Ambient types for Cloudflare Workers Email Routing (`send_email` binding). */
declare module 'cloudflare:email' {
  export class EmailMessage {
    readonly from: string;
    readonly to: string;
    constructor(from: string, to: string, raw: ReadableStream<Uint8Array> | string);
  }
}

interface SendEmail {
  send(message: import('cloudflare:email').EmailMessage): Promise<void>;
}
