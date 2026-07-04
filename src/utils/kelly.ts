/**
 * Calcula o valor a apostar dado o saldo e a fração Kelly.
 * kelly vem como fração decimal — ex: 0.25 = 25%.
 */
export function calcKellyAmount(bankroll: number, kelly: number): number {
  return bankroll * Math.max(0, Math.min(kelly, 1));
}