import { fireEvent, render, screen } from '@testing-library/react';
import { FotoDoProduto } from './FotoDoProduto';

const produto = { slug: 'orbe-cromo', nome: 'Orbe Cromo' };
const imagem = { url: 'http://imagens/orbe.webp', textoAlternativo: 'Orbe cromado sobre a mesa' };

describe('FotoDoProduto', () => {
  it('mostra a foto e, se ela não carregar, o objeto desenhado', () => {
    render(<FotoDoProduto produto={produto} imagem={imagem} />);
    const foto = screen.getByRole('img', { name: 'Orbe cromado sobre a mesa' });
    fireEvent.error(foto);
    expect(foto).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Orbe Cromo' })).toHaveClass('obj', 'chrome');
  });

  it('decorativo não aparece para o leitor de tela', () => {
    render(<FotoDoProduto produto={produto} decorativo />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
