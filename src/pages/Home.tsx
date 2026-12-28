import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Button, ProductObject } from '@ruan-diego/mini-design-system';
import { buscarProdutos, listarCategorias, type Categoria, type Produto } from '../api/catalogo';
import { useRecurso, type EstadoRecurso } from '../api/useRecurso';
import { objetoDaCategoria } from '../components/objetos';
import { ProdutoCard, ProdutoCardEsqueleto } from '../components/ProdutoCard';
import { useSelosDeEstoque } from '../components/selosDeEstoque';
import './home.css';

function Seta() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Mesmas colunas e alturas do carrossel pronto, para nada mudar de lugar quando os produtos chegam. */
function CarrosselEsqueleto() {
  return (
    <ul className="home-lista home-carrossel" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i}>
          <ProdutoCardEsqueleto />
        </li>
      ))}
    </ul>
  );
}

function CategoriasEsqueleto() {
  return (
    <ul className="home-categorias" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: 4 }, (_, i) => (
        <li key={i} className="card home-categoria home-categoria-esqueleto" />
      ))}
    </ul>
  );
}

function Erro({ aoTentar }: { aoTentar: () => void }) {
  return (
    <div className="home-aviso" role="alert">
      <p>Não consegui carregar esta parte do catálogo.</p>
      <Button variante="secundario" pequeno onClick={aoTentar}>
        Tentar de novo
      </Button>
    </div>
  );
}

const principaisDe = (categorias: Categoria[]) => categorias.filter((c) => c.paiId === null);

/** Carrossel por rolagem horizontal com scroll-snap: funciona com teclado (Tab) e sem JavaScript extra. */
function Carrossel({ produtos }: { produtos: Produto[] }) {
  const seloDeEstoque = useSelosDeEstoque(produtos);
  return (
    <ul className="home-lista home-carrossel">
      {produtos.map((p) => (
        <li key={p.id}>
          <ProdutoCard produto={p} selo={seloDeEstoque(p)} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Os produtos mais baratos. O catálogo ainda não expõe data de cadastro nem vendas, então a home não promete
 * "Novidades" nem "Mais vendidos": mostra a ordem que existe de verdade.
 */
function MenoresPrecos() {
  const id = useId();
  const estado = useRecurso((s) => buscarProdutos({ ordem: 'menor-preco', tamanho: 8 }, s));
  return (
    <section className="wrap home-secao" aria-labelledby={id}>
      <div className="home-secao-topo">
        <h2 className="h2" id={id}>
          Menores preços
        </h2>
        <Link to="/produtos" className="home-ver-todos">
          Todos os produtos
        </Link>
      </div>
      {estado.situacao === 'carregando' && <CarrosselEsqueleto />}
      {(estado.situacao === 'erro' || estado.situacao === 'naoEncontrado') && <Erro aoTentar={estado.recarregar} />}
      {estado.situacao === 'pronto' &&
        (estado.dados.itens.length === 0 ? (
          <p className="muted">Ainda não há produtos cadastrados.</p>
        ) : (
          <Carrossel produtos={estado.dados.itens} />
        ))}
    </section>
  );
}

function Categorias() {
  const estado: EstadoRecurso<Categoria[]> = useRecurso((s) => listarCategorias(s));
  const principais = estado.situacao === 'pronto' ? principaisDe(estado.dados) : [];
  if (estado.situacao === 'pronto' && principais.length === 0) return null;
  return (
    <section className="wrap home-secao" aria-labelledby="home-categorias">
      <div className="home-secao-topo">
        <h2 className="h2" id="home-categorias">
          Categorias
        </h2>
      </div>
      {estado.situacao === 'carregando' && <CategoriasEsqueleto />}
      {(estado.situacao === 'erro' || estado.situacao === 'naoEncontrado') && <Erro aoTentar={estado.recarregar} />}
      {estado.situacao === 'pronto' && (
        <ul className="home-categorias">
          {principais.map((c) => (
            <li key={c.id}>
              <Link to={`/produtos?categoria=${encodeURIComponent(c.slug)}`} className="home-categoria card">
                <span className="home-categoria-objeto">
                  <ProductObject {...objetoDaCategoria(c.slug)} />
                </span>
                <span className="home-categoria-nome h3">
                  {c.nome}
                  <Seta />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Home() {
  return (
    <div className="home">
      <section className="wrap home-banner">
        <div className="home-banner-texto">
          <h1 className="h1">Objetos de mesa</h1>
          <p className="muted home-subtitulo">Esferas, anéis, cápsulas e blocos em vidro, cromo e argila, com entrega para todo o Brasil.</p>
          <Link to="/produtos" className="btn btn-pri">
            Ver produtos
          </Link>
        </div>
        <div className="home-banner-objetos" aria-hidden="true">
          <ProductObject className="home-objeto-1" />
          <ProductObject material="lime" className="home-objeto-2" />
          <ProductObject forma="capsula" material="iris" className="home-objeto-3" />
        </div>
      </section>
      <Categorias />
      <MenoresPrecos />
    </div>
  );
}
