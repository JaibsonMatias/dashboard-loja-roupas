function formatarDataHoraLocal(data, horario) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}T${horario}`;
}

export function obterIntervalosRelatorio(periodo, agora = new Date()) {
    const ano = agora.getFullYear();
    const mes = agora.getMonth();
    const dia = agora.getDate();

    let inicio;
    let fim;

    if (periodo === "Este mês") {
        inicio = new Date(ano, mes, 1);
        fim = new Date(ano, mes + 1, 0);
    } else if (periodo === "Mês anterior") {
        inicio = new Date(ano, mes - 1, 1);
        fim = new Date(ano, mes, 0);
    } else {
        inicio = new Date(ano, 0, 1);
        fim = new Date(ano, 11, 31);
    }

    const ultimoDiaMesAnterior = new Date(ano, mes, 0).getDate();
    const diaComparacao = Math.min(dia, ultimoDiaMesAnterior);
    const inicioMesAnterior = new Date(ano, mes - 1, 1);
    const fimMesAnterior = new Date(ano, mes - 1, diaComparacao);
    const inicioMesAtual = new Date(ano, mes, 1);
    const fimMesAtual = new Date(ano, mes, dia);

    return {
        inicio: formatarDataHoraLocal(inicio, "00:00:00"),
        fim: formatarDataHoraLocal(fim, "23:59:59"),
        inicioAtual: formatarDataHoraLocal(inicioMesAtual, "00:00:00"),
        fimAtual: formatarDataHoraLocal(fimMesAtual, "23:59:59"),
        inicioAnterior: formatarDataHoraLocal(inicioMesAnterior, "00:00:00"),
        fimAnterior: formatarDataHoraLocal(fimMesAnterior, "23:59:59"),
    };
}
