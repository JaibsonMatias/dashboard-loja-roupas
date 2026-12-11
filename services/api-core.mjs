import { criarHeadersAutenticados } from "./auth-utils.mjs";

export function criarApiFetch({ fetchImpl, getToken, onUnauthorized, timeoutMs = 30000 }) {
    return async function apiFetch(input, init = {}) {
        const headers = criarHeadersAutenticados(init.headers, getToken());
        const controller = new AbortController();
        const signalOriginal = init.signal;
        const abortOriginal = () => controller.abort(signalOriginal.reason);

        if (signalOriginal?.aborted) {
            abortOriginal();
        } else {
            signalOriginal?.addEventListener("abort", abortOriginal, { once: true });
        }

        const timeoutId = setTimeout(() => {
            controller.abort(new DOMException(
                `A requisição excedeu o limite de ${timeoutMs} ms.`,
                "TimeoutError"
            ));
        }, timeoutMs);

        try {
            const resposta = await fetchImpl(input, {
                ...init,
                headers,
                signal: controller.signal,
            });

            if (resposta.status === 401 && onUnauthorized) {
                onUnauthorized(resposta);
            }

            return resposta;
        } finally {
            clearTimeout(timeoutId);
            signalOriginal?.removeEventListener("abort", abortOriginal);
        }
    };
}

export async function lerMensagemErro(resposta, fallback) {
    try {
        const payload = await resposta.clone().json();

        if (typeof payload?.message === "string" && payload.message.trim()) {
            return payload.message.trim();
        }

        if (
            payload?.validationErrors &&
            typeof payload.validationErrors === "object" &&
            !Array.isArray(payload.validationErrors)
        ) {
            const mensagens = Object.entries(payload.validationErrors)
                .filter(([, mensagem]) => typeof mensagem === "string" && mensagem.trim())
                .map(([campo, mensagem]) => `${campo}: ${mensagem.trim()}`);

            if (mensagens.length > 0) {
                return mensagens.join(" ");
            }
        }
    } catch {
        // Respostas sem JSON seguem para o fallback seguro.
    }

    const contentType = resposta.headers.get("content-type") || "";
    if (contentType.includes("text/plain")) {
        try {
            const mensagem = (await resposta.text()).trim();
            if (mensagem) return mensagem;
        } catch {
            // Mantém a mensagem padrão quando o corpo não puder ser lido.
        }
    }

    return fallback;
}
