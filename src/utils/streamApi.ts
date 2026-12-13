export async function streamSseEndpoint(
  url: string,
  payload: unknown,
  signal: AbortSignal,
  callbacks: {
    onChunk: (text: string) => void;
    onError: (message: string) => void;
    onDone?: () => void;
  }
): Promise<void> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let errMsg = "Javob olishda xatolik yuz berdi. Qayta urinib ko‘ring.";
    try {
      const errData = (await response.json()) as { error?: string };
      if (errData?.error) errMsg = errData.error;
    } catch {
      // Fallback to default message
    }
    callbacks.onError(errMsg);
    return;
  }

  if (!response.body) {
    callbacks.onError("Serverdan javob oqimi olinmadi.");
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const eventChunk of events) {
      const lines = eventChunk.split("\n");
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const jsonPayload = line.slice(6).trim();
        if (!jsonPayload) continue;

        try {
          const parsed = JSON.parse(jsonPayload) as {
            text?: string;
            error?: string;
            done?: boolean;
          };

          if (parsed.error) {
            callbacks.onError(parsed.error);
            return;
          }

          if (parsed.text) {
            callbacks.onChunk(parsed.text);
          }

          if (parsed.done) {
            callbacks.onDone?.();
          }
        } catch {
          // Ignore partial or malformed chunk
        }
      }
    }
  }
}
