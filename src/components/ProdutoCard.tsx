import { Link } from 'react-router-dom';
import { Button, Pill } from '@ruan-diego/mini-design-system';
import { useAdicionarAoCarrinho } from '../barramento';
import type { Produto } from '../api/catalogo';
import { FotoDoProduto } from './FotoDoProduto';

export type Selo = 'ultimas-unidades' | 'esgotado';

const selos: Record<Selo, { texto: string; tom: 'aviso' | 'erro' }> = {
  'ultimas-unidades': { texto: 'Últimas unidades', tom: 'aviso' },
  esgotado: { texto: 'Esgotado', tom: 'erro' },
};

export const formatarPreco = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

interface Props {
  produto: Produto;
  /** Só para o que foge do normal; vem de `useSelosDeEstoque`. */
  selo?: Selo;
}

/** Lugar do card enquanto os produtos carregam. */
export function ProdutoCardEsqueleto() {
  return (
    <div className="produto-card-esqueleto">
      <div className="pimg" />
      <div className="produto-card-esqueleto-texto" />
      <div className="produto-card-esqueleto-botao" />
    </div>
  );
}

export function ProdutoCard({ produto, selo }: Props) {
  const esgotado = selo === 'esgotado';
  const adicionar = useAdicionarAoCarrinho();
  return (
    <article className={`produto-card${esgotado ? ' esgotado' : ''}`}>
      <Link to={`/produtos/${produto.slug}`} className="produto-card-link" aria-label={`${produto.nome}, ${formatarPreco(produto.preco)}${selo ? `, ${selos[selo].texto}` : ''}`}>
        <div className="pimg">
          <FotoDoProduto produto={produto} imagem={produto.imagens[0]} decorativo />
          {selo && (
            <Pill tom={selos[selo].tom} className="produto-card-selo">
              {selos[selo].texto}
            </Pill>
          )}
        </div>
        <div className="pmeta">
          <h3 className="h4">{produto.nome}</h3>
          <p className="price produto-card-preco">{formatarPreco(produto.preco)}</p>
        </div>
      </Link>
      {/* Fora do <Link>: botão dentro de link é HTML inválido e o clique navegaria junto. */}
      <Button
        variante="secundario"
        pequeno
        bloco
        className="produto-card-adicionar"
        disabled={esgotado}
        aria-label={esgotado ? `${produto.nome}, esgotado` : `Adicionar ${produto.nome} ao carrinho`}
        onClick={() => adicionar(produto.id, 1)}
      >
        {esgotado ? 'Esgotado' : 'Adicionar'}
      </Button>
    </article>
  );
}
