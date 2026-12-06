export type PeriodoRelatorio = "Este mês" | "Mês anterior" | "Este ano";

export interface IntervalosRelatorio {
    inicio: string;
    fim: string;
    inicioAtual: string;
    fimAtual: string;
    inicioAnterior: string;
    fimAnterior: string;
}

export function obterIntervalosRelatorio(
    periodo: PeriodoRelatorio,
    agora?: Date
): IntervalosRelatorio;
