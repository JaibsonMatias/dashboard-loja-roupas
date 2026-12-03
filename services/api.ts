import { construirUrlImagem as construirUrlImagemBase } from "./url-utils.mjs";
import {
    criarHeadersAutenticados,
    lerToken,
    removerToken,
} from "./auth-utils.mjs";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const TOKEN_KEY = "loja_roupas_access_token";

export interface LoginResponse {
    token: string;
    tokenType: string;
    expiresInSeconds: number;
    username: string;
}

export function getAuthToken(): string | null {
    if (typeof window === "undefined") return null;
    return lerToken(window.localStorage, TOKEN_KEY);
}

export function logout(): void {
    if (typeof window !== "undefined") {
        removerToken(window.localStorage, TOKEN_KEY);
    }
}

export async function login(
    username: string,
    password: string
): Promise<LoginResponse> {
    const resposta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });
    if (!resposta.ok) {
        throw new Error("Usuário ou senha inválidos.");
    }
    const dados = (await resposta.json()) as LoginResponse;
    window.localStorage.setItem(TOKEN_KEY, dados.token);
    return dados;
}

async function apiFetch(
    input: RequestInfo | URL,
    init: RequestInit = {}
): Promise<Response> {
    const headers = criarHeadersAutenticados(init.headers, getAuthToken());
    const resposta = await fetch(input, { ...init, headers });
    if (
        resposta.status === 401 &&
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
    ) {
        logout();
        // A chamada ocorre fora de um componente React, após uma resposta 401.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
    }
    return resposta;
}

export function construirUrlImagem(caminho: string): string {
    return construirUrlImagemBase(caminho, API_URL);
}
