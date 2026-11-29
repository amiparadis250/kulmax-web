/**
 * Server-sent change notices. Each one only says which collection changed; the
 * browser reloads through the list endpoint, so access rules still decide what
 * it sees.
 */
import { onChange } from '@/lib/db.server';

export const dynamic = 'force-dynamic';

const KEEPALIVE_MS = 25 * 1000; // 25 seconds

export function GET(request: Request) {
	const encoder = new TextEncoder();
	let cleanup = () => {};

	const stream = new ReadableStream<Uint8Array>({
		start(controller) {
			const send = (text: string) => {
				try {
					controller.enqueue(encoder.encode(text));
				} catch {
					cleanup();
				}
			};

			send(': connected\n\n');

			const unsubscribe = onChange(event => send(`data: ${JSON.stringify(event)}\n\n`));
			const keepalive = setInterval(() => send(': ping\n\n'), KEEPALIVE_MS);

			cleanup = () => {
				clearInterval(keepalive);
				unsubscribe();
			};

			request.signal.addEventListener('abort', () => {
				cleanup();

				try {
					controller.close();
				} catch {
					// Already closed.
				}
			});
		},
		cancel() {
			cleanup();
		},
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/event-stream',
			// `no-transform` keeps response compression from buffering the stream.
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
			'X-Accel-Buffering': 'no',
		},
	});
}
