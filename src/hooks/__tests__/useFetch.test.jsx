import { render, screen, fireEvent } from '@testing-library/react';
import useFetch from '../useFetch';
import { setCached, setPending, invalidate } from '../../services/cache';

// Componente mínimo para montar el hook y observar sus tres estados
// (carga, error y datos) más la acción de reintento.
function Probe({ fetcher, cacheKey }) {
  const { data, loading, error, retry } = useFetch(fetcher, cacheKey);

  if (loading) return <p>Cargando...</p>;
  if (error) {
    return (
      <div>
        <p>Error: {error.message}</p>
        <button type="button" onClick={retry}>
          Reintentar
        </button>
      </div>
    );
  }
  return <p>Datos: {data}</p>;
}

// Fetcher que nunca resuelve: sirve para verificar que el hook
// no dispara consultas cuando los datos ya están disponibles.
const neverResolves = () => new Promise(() => {});

describe('useFetch', () => {
  test('muestra carga y luego los datos cuando la petición responde', async () => {
    const fetcher = jest.fn(() => Promise.resolve('París'));

    render(<Probe fetcher={fetcher} cacheKey="hook-success" />);

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(await screen.findByText('Datos: París')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  test('muestra el error y reintenta volviendo a consultar', async () => {
    const fetcher = jest
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce('París');

    render(<Probe fetcher={fetcher} cacheKey="hook-retry" />);

    expect(await screen.findByText('Error: boom')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Datos: París')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  test('usa la caché existente sin disparar una nueva consulta', () => {
    setCached('hook-cached', 'desde-cache');
    const fetcher = jest.fn(neverResolves);

    render(<Probe fetcher={fetcher} cacheKey="hook-cached" />);

    expect(screen.getByText('Datos: desde-cache')).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();

    invalidate('hook-cached');
  });

  test('comparte una petición ya en curso en lugar de duplicarla', async () => {
    setPending('hook-shared', Promise.resolve('compartido'));
    const fetcher = jest.fn(neverResolves);

    render(<Probe fetcher={fetcher} cacheKey="hook-shared" />);

    expect(await screen.findByText('Datos: compartido')).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
