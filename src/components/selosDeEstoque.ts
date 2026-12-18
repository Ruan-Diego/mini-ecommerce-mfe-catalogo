import { consultarSaldos, type Disponibilidade } from '../api/estoque';
import type { Produto } from '../api/catalogo';
import { useRecurso } from '../api/useRecurso';
import type { Selo } from './ProdutoCard';

/** Sem saldo cadastrado ou zerado = esgotado; "últimas unidades" é a regra de estoque baixo do estoque-service. */
export function seloDoSaldo(saldo?: Disponibilidade): Selo | undefined {
  if (!saldo?.emEstoque) return 'esgotado';
  return saldo.estoqueBaixo ? 'ultimas-unidades' : undefined;
}

/**
 * Selo de estoque de cada produto de uma lista, numa consulta só. Enquanto o estoque-service não responde, ou se ele
 * estiver fora do ar, ninguém ganha selo: a vitrine continua vendendo e quem decide de verdade é a reserva do pedido.
 */
export function useSelosDeEstoque(produtos: readonly Produto[]): (produto: Produto) => Selo | undefined {
  const ids = produtos.map((p) => p.id);
  const saldos = useRecurso(async (s) => (ids.length === 0 ? [] : consultarSaldos(ids, s)), ids);
  if (saldos.situacao !== 'pronto') return () => undefined;
  const porId = new Map(saldos.dados.map((s) => [s.produtoId, s]));
  return (produto) => seloDoSaldo(porId.get(produto.id));
}
