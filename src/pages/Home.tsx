import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Button, ProductObject } from '@ruan-diego/mini-design-system';
import { buscarProdutos, listarCategorias, type Categoria, type Produto } from '../api/catalogo';
import { useRecurso, type EstadoRecurso } from '../api/useRecurso';
import { objetoDaCategoria } from '../components/objetos';
import { ProdutoCard, type Selo } from '../components/ProdutoCard';
import { useSelosDeEstoque } from '../components/selosDeEstoque';
import './home.css';

function Seta() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Skeleton({ quantidade }: { quantidade: number }) {
  return (
    <ul className="home-lista" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: quantidade }, (_, i) => (
        <li key={i} className="home-skeleton" />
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

interface CarrosselProps {
  titulo: string;
  /** Âncora da seção, para o link do banner. */
  ancora?: string;
  produtos: Produto[];
  /** Selo da seção. O de estoque (esgotado, últimas unidades) tem prioridade sobre ele. */
  selo?: Selo;
}

/** Carrossel por rolagem horizontal com scroll-snap: funciona com teclado (Tab) e sem JavaScript extra. */
function Carrossel({ titulo, ancora, produtos, selo }: CarrosselProps) {
  const id = useId();
  const seloDeEstoque = useSelosDeEstoque(produtos);
  return (
    <section className="wrap home-secao" aria-labelledby={id} id={ancora}>
      <div className="home-secao-topo">
        <h2 className="h2" id={id}>
          {titulo}
        </h2>
        <Link to="/produtos" className="home-ver-todos">
          Ver tudo <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ul className="home-lista home-carrossel">
        {produtos.map((p) => (
          <li key={p.id}>
            <ProdutoCard produto={p} selo={seloDeEstoque(p) ?? selo} />
          </li>
        ))}
      </ul>
    </section>
  );
}

type PropsSecao = Pick<CarrosselProps, 'titulo' | 'ancora' | 'selo'> & { ordem: 'nome' | 'menor-preco' };

function SecaoProdutos({ titulo, ancora, ordem, selo }: PropsSecao) {
  const estado = useRecurso((s) => buscarProdutos({ ordem, tamanho: 8 }, s), [ordem]);
  if (estado.situacao === 'carregando') return <div className="wrap home-secao"><Skeleton quantidade={4} /></div>;
  if (estado.situacao === 'erro' || estado.situacao === 'naoEncontrado') return <div className="wrap home-secao"><Erro aoTentar={estado.recarregar} /></div>;
  if (estado.dados.itens.length === 0) {
    return (
      <div className="wrap home-secao">
        <p className="muted">{titulo}: ainda não há produtos cadastrados.</p>
      </div>
    );
  }
  return <Carrossel titulo={titulo} ancora={ancora} produtos={estado.dados.itens} selo={selo} />;
}

const principaisDe = (categorias: Categoria[]) => categorias.filter((c) => c.paiId === null);

/** Faixa decorativa com os nomes das categorias repetidos até passar da largura da tela. */
function Faixa({ categorias }: { categorias: EstadoRecurso<Categoria[]> }) {
  const nomes = categorias.situacao === 'pronto' ? principaisDe(categorias.dados).map((c) => c.nome) : [];
  if (nomes.length === 0) return null;
  const repetidos = Array.from({ length: Math.ceil(12 / nomes.length) }, () => nomes).flat();
  return (
    <div className="marquee home-faixa" aria-hidden="true">
      {repetidos.join(' · ')} ·
    </div>
  );
}

function Categorias({ estado }: { estado: EstadoRecurso<Categoria[]> }) {
  if (estado.situacao === 'carregando') return <div className="wrap home-secao"><Skeleton quantidade={4} /></div>;
  if (estado.situacao === 'erro' || estado.situacao === 'naoEncontrado') return <div className="wrap home-secao"><Erro aoTentar={estado.recarregar} /></div>;
  const principais = principaisDe(estado.dados);
  if (principais.length === 0) return null;
  return (
    <section className="wrap home-secao" aria-labelledby="home-categorias">
      <div className="home-secao-topo">
        <h2 className="h2" id="home-categorias">
          Categorias
        </h2>
        <span className="eyebrow">
          {String(principais.length).padStart(2, '0')} {principais.length === 1 ? 'forma' : 'formas'}
        </span>
      </div>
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
    </section>
  );
}

export function Home() {
  const categorias = useRecurso((s) => listarCategorias(s));
  return (
    <div className="home">
      <div className="glow home-brilho" />
      <section className="wrap home-banner">
        <div className="home-banner-texto">
          <span className="eyebrow">Coleção 01 — Objetos de mesa</span>
          <h1 className="h1">
            Formas que ocupam <span className="ac">luz.</span>
          </h1>
          <p className="muted home-subtitulo">
            Esferas, anéis e cápsulas em vidro, cromo e argila. Produzidos em lotes pequenos e enviados para todo o Brasil.
          </p>
          <div className="home-banner-acoes">
            <Link to="/produtos" className="btn btn-pri">
              Explorar coleção <Seta />
            </Link>
            <a href="#mais-vendidos" className="btn btn-sec">
              Mais vendidos
            </a>
          </div>
        </div>
        <div className="home-banner-objetos" aria-hidden="true">
          <div className="orbit home-orbita-1" />
          <div className="orbit home-orbita-2" />
          <ProductObject className="home-objeto-1" />
          <ProductObject material="lime" className="home-objeto-2" />
          <ProductObject forma="capsula" material="iris" className="home-objeto-3" />
        </div>
      </section>
      <Faixa categorias={categorias} />
      <Categorias estado={categorias} />
      {/* Provisório: o catálogo ainda não expõe data de cadastro nem vendas. "Novidades" usa a ordem
          alfabética e "Mais vendidos" o menor preço até existirem pedidos (Fase 3) e ordem por recência. */}
      <SecaoProdutos titulo="Novidades" ordem="nome" selo="novo" />
      <SecaoProdutos titulo="Mais vendidos" ancora="mais-vendidos" ordem="menor-preco" />
    </div>
  );
}
