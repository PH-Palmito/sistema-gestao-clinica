import { formatarCep, formatarCnpj, formatarCpf, formatarData, somenteDigitos } from './formatacao';

describe('formatacao', () => {
  it('remove tudo que não é dígito', () => {
    expect(somenteDigitos('12.345.678/0001-90')).toBe('12345678000190');
  });

  it('aplica máscaras quando a quantidade de dígitos está completa', () => {
    expect(formatarCpf('12345678901')).toBe('123.456.789-01');
    expect(formatarCnpj('12345678000190')).toBe('12.345.678/0001-90');
    expect(formatarCep('40110000')).toBe('40110-000');
  });

  it('mantém o valor original quando incompleto', () => {
    expect(formatarCpf('123')).toBe('123');
    expect(formatarCnpj(null)).toBe('');
  });

  it('converte LocalDate do back para dd/mm/aaaa', () => {
    expect(formatarData('2026-10-15')).toBe('15/10/2026');
  });
});
