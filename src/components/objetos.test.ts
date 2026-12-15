import { objetoDaCategoria, objetoDoSlug } from './objetos';

describe('objeto que faz o papel de foto', () => {
  it('usa a forma e o material que o nome já diz', () => {
    expect(objetoDoSlug('anel-iris')).toEqual({ forma: 'anel', material: 'iris' });
    expect(objetoDoSlug('orbe-vidro-lima')).toEqual({ forma: 'esfera', material: 'lime' });
  });

  it('sem pista no nome, é sempre o mesmo para o mesmo slug', () => {
    expect(objetoDoSlug('luminaria')).toEqual(objetoDoSlug('luminaria'));
  });

  it('as categorias do canvas têm objeto próprio', () => {
    expect(objetoDaCategoria('blocos')).toEqual({ forma: 'bloco', material: 'clay' });
  });
});
