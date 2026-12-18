import { useState } from 'react';
import { ProductObject } from '@ruan-diego/mini-design-system';
import type { Produto } from '../api/catalogo';
import { objetoDoSlug } from './objetos';

interface Props {
  produto: Pick<Produto, 'slug' | 'nome'>;
  imagem?: Produto['imagens'][number];
  /** No card, o nome já está no link: o objeto fica decorativo. Na galeria ele faz o papel da foto e tem rótulo. */
  decorativo?: boolean;
}

/**
 * Foto do produto. Sem foto cadastrada, ou quando ela não carrega (arquivo apagado, armazenamento fora do ar), entra o
 * objeto desenhado no lugar do ícone de imagem quebrada. Use `key={imagem.url}` quando a imagem puder mudar: o "não
 * carregou" vale para aquela imagem.
 */
export function FotoDoProduto({ produto, imagem, decorativo = false }: Props) {
  const [falhou, setFalhou] = useState(false);
  if (imagem && !falhou) {
    return <img src={imagem.url} alt={imagem.textoAlternativo} loading="lazy" className="produto-card-img" onError={() => setFalhou(true)} />;
  }
  return <ProductObject {...objetoDoSlug(produto.slug)} rotulo={decorativo ? undefined : produto.nome} />;
}
