export function construirUrlImagem(caminho, apiUrl) {
    if (/^https?:\/\//i.test(caminho)) {
        return caminho;
    }

    const caminhoNormalizado = caminho.startsWith("/")
        ? caminho
        : `/${caminho}`;

    return `${apiUrl}${caminhoNormalizado}`;
}
