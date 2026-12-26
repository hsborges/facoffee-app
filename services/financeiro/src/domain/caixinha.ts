import { type Gasto, saidaDaCaixinha, TIPOS_DE_GASTO, type TipoDeGasto } from './gasto.js';

/** What entered and left the caixinha, summed. */
export type TotaisDaCaixinha = {
  /** Sum of the pagamentos recebidos. */
  readonly recebidoEmCentavos: number;
  /** Gastos feitos, summed per origem. */
  readonly gastos: readonly Pick<Gasto, 'origem' | 'valorEmCentavos'>[];
  /** Sum of the reembolsos feitos. */
  readonly reembolsadoEmCentavos: number;
};

/** Leituras *Saldo da caixinha*, *Gastos do ano anterior* and *Gastos do ano atual*. */
export type Caixinha = {
  /** Negative when the gastos pela caixinha passed what was received. */
  readonly saldoEmCentavos: number;
  /** All gastos of the year before, de qualquer origem: the base for the valor da cota. */
  readonly gastosDoAnoAnteriorEmCentavos: number;
  /** The same gastos, per tipo de gasto. */
  readonly gastosDoAnoAnteriorPorTipoEmCentavos: Readonly<Record<TipoDeGasto, number>>;
  /** The gastos of this year up to now, counted alike: the base for the valor of the next year. */
  readonly gastosDoAnoAtualEmCentavos: number;
  /** The same gastos, per tipo de gasto. */
  readonly gastosDoAnoAtualPorTipoEmCentavos: Readonly<Record<TipoDeGasto, number>>;
};

/**
 * *Saldo da caixinha*: pagamentos recebidos minus gastos pagos pela caixinha and reembolsos. A gasto
 * pago do próprio bolso only leaves with its reembolso.
 */
export const saldoDaCaixinha = ({
  recebidoEmCentavos,
  gastos,
  reembolsadoEmCentavos,
}: TotaisDaCaixinha): number =>
  recebidoEmCentavos -
  gastos.reduce((total, gasto) => total + saidaDaCaixinha(gasto), 0) -
  reembolsadoEmCentavos;

/** What entered and left the caixinha in a period. */
export type Movimento = {
  /** Sum of the pagamentos recebidos. */
  readonly recebidoEmCentavos: number;
  /** What left: gastos pagos pela caixinha and reembolsos, each with the tipo of its gasto. */
  readonly saidas: readonly { readonly tipo: TipoDeGasto; readonly valorEmCentavos: number }[];
};

/** Leitura *Caixinha do ano*: what entered, what left per tipo de gasto and what was left. */
export type CaixinhaDoAno = {
  readonly ano: number;
  readonly saldoNoInicioEmCentavos: number;
  readonly recebidoEmCentavos: number;
  readonly gastosPorTipoEmCentavos: Readonly<Record<TipoDeGasto, number>>;
  /** The saldo no início plus what was recebido minus the gastos of every tipo. */
  readonly saldoNoFimEmCentavos: number;
};

type ValorPorTipo = readonly Pick<Gasto, 'tipo' | 'valorEmCentavos'>[];

const soma = (valores: ValorPorTipo) =>
  valores.reduce((total, { valorEmCentavos }) => total + valorEmCentavos, 0);

const porTipo = (valores: ValorPorTipo) =>
  Object.fromEntries(
    TIPOS_DE_GASTO.map((tipo) => [tipo, soma(valores.filter((valor) => valor.tipo === tipo))]),
  ) as Record<TipoDeGasto, number>;

/** The {@link Caixinha}, from its totais and the gastos feitos in the year before and in this one. */
export const caixinha = (
  totais: TotaisDaCaixinha,
  gastosDoAnoAnterior: ValorPorTipo,
  gastosDoAnoAtual: ValorPorTipo,
): Caixinha => ({
  saldoEmCentavos: saldoDaCaixinha(totais),
  gastosDoAnoAnteriorEmCentavos: soma(gastosDoAnoAnterior),
  gastosDoAnoAnteriorPorTipoEmCentavos: porTipo(gastosDoAnoAnterior),
  gastosDoAnoAtualEmCentavos: soma(gastosDoAnoAtual),
  gastosDoAnoAtualPorTipoEmCentavos: porTipo(gastosDoAnoAtual),
});

/**
 * *Caixinha do ano* from the movimento `antes` the year and the one `noAno`. A gasto pago do
 * próprio bolso counts in the year of its reembolso, when its money leaves the caixinha.
 */
export const caixinhaDoAno = (ano: number, antes: Movimento, noAno: Movimento): CaixinhaDoAno => {
  const saldoNoInicioEmCentavos = antes.recebidoEmCentavos - soma(antes.saidas);
  return {
    ano,
    saldoNoInicioEmCentavos,
    recebidoEmCentavos: noAno.recebidoEmCentavos,
    gastosPorTipoEmCentavos: porTipo(noAno.saidas),
    saldoNoFimEmCentavos: saldoNoInicioEmCentavos + noAno.recebidoEmCentavos - soma(noAno.saidas),
  };
};

/** Years turn at midnight in Brasília (ADR 0039). */
export const FUSO = 'America/Sao_Paulo';

const formatoDoAno = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric' });

/** The year of an instant in Brasília time. */
export const anoDe = (instante: Date): number => Number(formatoDoAno.format(instante));
