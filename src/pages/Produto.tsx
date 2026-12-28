import { useState } from 'react';
import { useAdicionarAoCarrinho } from '../barramento';
import { Link, useParams } from 'react-router-dom';
import { Button, Pill, QuantityStepper } from '@ruan-diego/mini-design-system';
import { buscarProdutos, listarCategorias, obterProduto, type Categoria, type Produto as ProdutoApi } from '../api/catalogo';
import { consultarDisponibilidade } from '../api/estoque';
import { useRecurso } from '../api/useRecurso';
import { FotoDoProduto } from '../components/FotoDoProduto';
import { SimuladorFrete } from '../components/SimuladorFrete';
import { formatarPreco, ProdutoCard } from '../components/ProdutoCard';
import { useSelosDeEstoque } from '../components/selosDeEstoque';
import './listagem.css';
import './produto.css';

const MAX_QUANTIDADE = 10;
/** Parcelas sem juros que o checkout oferece. */
const PARCELAS = 3;

function Galeria({ produto }: { produto: ProdutoApi }) {
  const [indice, setIndice] = useState(0);
  const atual = produto.imagens[indice];
  return (
    <div className="prod-galeria">
      <div className="pimg prod-foto">
        <FotoDoProduto key={atual?.url} produto={produto} imagem={atual} />
      </div>
      {produto.imagens.length > 1 && (
        <ul className="prod-miniaturas" aria-label="Imagens do produto">
          {produto.imagens.map((img, i) => (
            <li key={img.url}>
              <button type="button" className="prod-miniatura" aria-pressed={i === indice} aria-label={`Ver imagem ${i + 1}: ${img.textoAlternativo}`} onClick={() => setIndice(i)}>
                <img src={img.url} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface PropsCompra {
  produto: ProdutoApi;
  disponivel: boolean;
  /** Saldo vendável, quando o estoque respondeu: limita a quantidade e alimenta o aviso de últimas unidades. */
  unidades?: number;
  /** O estoque-service ainda não respondeu: o botão espera. */
  verificando?: boolean;
  /** O estoque-service diz que o saldo está baixo (o limite é dele; aqui só muda o texto). */
  estoqueBaixo?: boolean;
}

/**
 * Compra do produto. `disponivel` e `unidades` vêm do estoque-service (ver CompraComEstoque). O clique em
 * "Adicionar ao carrinho" emite `carrinho:adicionar-item` com a quantidade escolhida; o mini-carrinho (outro MFE)
 * abre ao ouvir o evento.
 */
export function Compra({ produto, disponivel, unidades, verificando = false, estoqueBaixo = false }: PropsCompra) {
  const [quantidade, setQuantidade] = useState(1);
  const adicionar = useAdicionarAoCarrinho();
  const maximo = Math.max(1, Math.min(MAX_QUANTIDADE, unidades ?? MAX_QUANTIDADE));
  const podeComprar = disponivel && !verificando;

  // O normal é texto comum; etiqueta só para o que muda a decisão de compra.
  let selo = <span className="muted">Em estoque</span>;
  if (verificando) selo = <span className="muted">Verificando estoque…</span>;
  else if (!disponivel) selo = <Pill tom="erro">Esgotado</Pill>;
  else if (estoqueBaixo && unidades !== undefined) {
    selo = <Pill tom="aviso">{unidades === 1 ? 'Última unidade' : `Últimas ${unidades} unidades`}</Pill>;
  }

  const escolhida = Math.min(quantidade, maximo);
  return (
    <div className="prod-compra">
      <div>
        <p className="price prod-preco">{formatarPreco(produto.preco)}</p>
        <p className="muted prod-parcelas">
          ou {PARCELAS}× de {formatarPreco(produto.preco / PARCELAS)} sem juros
        </p>
      </div>
      <div className="prod-estoque">{selo}</div>
      <div className="prod-compra-linha">
        <QuantityStepper valor={escolhida} aoMudar={setQuantidade} min={1} max={maximo} rotulo={`Quantidade de ${produto.nome}`} />
        <Button variante="primario" disabled={!podeComprar} onClick={() => adicionar(produto.id, escolhida)}>
          {disponivel ? 'Adicionar ao carrinho' : 'Produto esgotado'}
        </Button>
      </div>
      {podeComprar && escolhida === MAX_QUANTIDADE && (
        <p className="prod-limite" role="status">
          Máximo de {MAX_QUANTIDADE} unidades por pedido.
        </p>
      )}
    </div>
  );
}

/**
 * Pergunta o saldo ao estoque-service. Sem saldo cadastrado (404) o produto está esgotado. Se o estoque-service
 * estiver fora do ar a compra não trava: a vitrine mostra como disponível, e quem decide de verdade é a reserva do
 * pedido (que cancela o pedido se faltar).
 */
function CompraComEstoque({ produto }: { produto: ProdutoApi }) {
  const estoque = useRecurso((s) => consultarDisponibilidade(produto.id, s), [produto.id]);
  if (estoque.situacao === 'carregando') return <Compra produto={produto} disponivel verificando />;
  if (estoque.situacao === 'naoEncontrado') return <Compra produto={produto} disponivel={false} />;
  if (estoque.situacao === 'erro') return <Compra produto={produto} disponivel />;
  const { emEstoque, disponivel, estoqueBaixo } = estoque.dados;
  return <Compra produto={produto} disponivel={emEstoque} unidades={disponivel} estoqueBaixo={estoqueBaixo} />;
}

/** Até 4 produtos da mesma categoria. É complemento da página: se a busca falhar ou não houver outro, a seção some. */
function DaMesmaCategoria({ produto, categoria }: { produto: ProdutoApi; categoria: Categoria }) {
  const busca = useRecurso((s) => buscarProdutos({ categoria: categoria.slug, tamanho: 5 }, s), [categoria.slug]);
  const outros = busca.situacao === 'pronto' ? busca.dados.itens.filter((p) => p.id !== produto.id).slice(0, 4) : [];
  const seloDeEstoque = useSelosDeEstoque(outros);
  if (outros.length === 0) return null;
  return (
    <section className="prod-relacionados" aria-labelledby="prod-relacionados">
      <h2 className="h2" id="prod-relacionados">
        Da mesma categoria
      </h2>
      <ul className="pgrid">
        {outros.map((p) => (
          <li key={p.id}>
            <ProdutoCard produto={p} selo={seloDeEstoque(p)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Produto() {
  const { slug = '' } = useParams();
  const estado = useRecurso((s) => obterProduto(slug, s), [slug]);
  const categorias = useRecurso((s) => listarCategorias(s));

  if (estado.situacao === 'carregando') {
    return <div className="wrap prod" aria-busy="true" aria-label="Carregando produto">
      <div className="prod-grade prod-esqueleto">
        <div className="pimg prod-foto" />
        <div className="prod-info">
          <div className="prod-esqueleto-nome" />
          <div className="prod-esqueleto-compra" />
          <div className="prod-esqueleto-frete" />
        </div>
      </div>
    </div>;
  }
  if (estado.situacao === 'erro') {
    return (
      <div className="wrap prod">
        <div className="prod-aviso" role="alert">
          <p>Não consegui carregar o produto.</p>
          <Button variante="secundario" pequeno onClick={estado.recarregar}>
            Tentar de novo
          </Button>
        </div>
      </div>
    );
  }
  if (estado.situacao === 'naoEncontrado') {
    return (
      <section className="wrap prod prod-404">
        <h1 className="h2">Produto não encontrado</h1>
        <p className="muted">Ele pode ter saído da loja, ou o link está incorreto.</p>
        <Link to="/produtos" className="btn btn-pri">
          Todos os produtos
        </Link>
      </section>
    );
  }

  const produto = estado.dados;
  const categoria = categorias.situacao === 'pronto' ? categorias.dados.find((c) => c.id === produto.categoriaId) : undefined;
  return (
    <article className="wrap prod">
      <nav aria-label="Você está em" className="trilha">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={categoria ? `/produtos?categoria=${encodeURIComponent(categoria.slug)}` : '/produtos'}>{categoria?.nome ?? 'Produtos'}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{produto.nome}</span>
      </nav>
      <div className="prod-grade">
        {/* `key`: ir de um produto a outro da mesma categoria reaproveita a tela, e foto e quantidade voltam ao início. */}
        <Galeria key={`foto-${produto.id}`} produto={produto} />
        <div className="prod-info">
          <h1 className="h2 prod-nome">{produto.nome}</h1>
          <CompraComEstoque key={produto.id} produto={produto} />
          <SimuladorFrete />
          <div className="prod-descricao">
            <h2 className="h4">Descrição</h2>
            <p className="muted">{produto.descricao}</p>
          </div>
        </div>
      </div>
      {categoria && <DaMesmaCategoria produto={produto} categoria={categoria} />}
    </article>
  );
}

