import type { FormaObjeto, MaterialObjeto } from '@ruan-diego/mini-design-system';

/** Objeto de CSS que faz o papel de foto quando não há imagem. */
export interface Objeto {
  forma: FormaObjeto;
  material: MaterialObjeto;
}

const formas: FormaObjeto[] = ['esfera', 'anel', 'capsula', 'bloco'];
const materiais: MaterialObjeto[] = ['chrome', 'lime', 'clay', 'ink', 'amber', 'iris'];

/** Hash estável do slug: o mesmo produto ganha sempre o mesmo objeto, no card e no detalhe. */
function hash(texto: string) {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Palavras do slug que já dizem a forma e o material ("anel-iris"). */
const FORMA_NO_NOME: Record<string, FormaObjeto> = { orbe: 'esfera', esfera: 'esfera', anel: 'anel', capsula: 'capsula', bloco: 'bloco' };
const MATERIAL_NO_NOME: Record<string, MaterialObjeto> = {
  cromo: 'chrome',
  chrome: 'chrome',
  lima: 'lime',
  lime: 'lime',
  argila: 'clay',
  tinta: 'ink',
  ambar: 'amber',
  iris: 'iris',
};

function noNome<T>(slug: string, nomes: Record<string, T>): T | undefined {
  const palavra = slug.split('-').find((p) => Object.hasOwn(nomes, p));
  return palavra === undefined ? undefined : nomes[palavra];
}

export function objetoDoSlug(slug: string): Objeto {
  const h = hash(slug);
  return {
    forma: noNome(slug, FORMA_NO_NOME) ?? formas[h % formas.length],
    material: noNome(slug, MATERIAL_NO_NOME) ?? materiais[(h >> 3) % materiais.length],
  };
}

/** As categorias do canvas têm o próprio objeto; as outras caem no do slug. */
const DAS_CATEGORIAS: Record<string, Objeto> = {
  esferas: { forma: 'esfera', material: 'chrome' },
  aneis: { forma: 'anel', material: 'lime' },
  capsulas: { forma: 'capsula', material: 'amber' },
  blocos: { forma: 'bloco', material: 'clay' },
};

export const objetoDaCategoria = (slug: string): Objeto => DAS_CATEGORIAS[slug] ?? objetoDoSlug(slug);
