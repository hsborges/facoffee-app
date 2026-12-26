import { describe, expect, it } from 'vitest';
import { situacao } from './credito.js';

const totais = { id: 'p-1', ativo: true, devidoEmCentavos: 6000, pagoEmCentavos: 6000 };

describe('situacao', () => {
  it('RN-FIN-15: is neither crédito nor pendente when the pagamentos cover the cotas exactly', () => {
    expect(situacao(totais)).toEqual({
      id: 'p-1',
      participando: true,
      creditoEmCentavos: 0,
      pendenciaEmCentavos: 0,
    });
  });

  it('RN-FIN-15: turns a pagamento adiantado into crédito', () => {
    expect(situacao({ ...totais, pagoEmCentavos: 18000 })).toMatchObject({
      creditoEmCentavos: 12000,
      pendenciaEmCentavos: 0,
    });
  });

  it('RN-FIN-17: is pendente by exactly what is missing, without multa or juros', () => {
    expect(situacao({ ...totais, pagoEmCentavos: 1000 })).toMatchObject({
      creditoEmCentavos: 0,
      pendenciaEmCentavos: 5000,
    });
  });

  it('RN-FIN-18: keeps crédito and pendência of whoever left', () => {
    expect(situacao({ ...totais, ativo: false, pagoEmCentavos: 9000 })).toEqual({
      id: 'p-1',
      participando: false,
      creditoEmCentavos: 3000,
      pendenciaEmCentavos: 0,
    });
    expect(situacao({ ...totais, ativo: false, pagoEmCentavos: 1000 })).toMatchObject({
      creditoEmCentavos: 0,
      pendenciaEmCentavos: 5000,
    });
  });
});
