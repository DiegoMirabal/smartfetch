import { SmartFetch } from './index';

// Simulamos la función fetch global de Node/Navegador
global.fetch = jest.fn();

describe('SmartFetch Core Features', () => {
  beforeEach(() => {
    // Limpiamos la simulación antes de cada prueba
    (global.fetch as jest.Mock).mockClear();
  });

  it('1. Debe realizar una petición GET exitosa', async () => {
    const mockData = { id: 1, name: 'Diego' };
    
    // Simulamos que el servidor responde con un status 200 (ok)
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const api = new SmartFetch();
    const result = await api.get('/user/1');

    expect(result).toEqual(mockData);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('2. Debe reintentar la petición si hay un error 500 del servidor', async () => {
    // Simulamos un error 500 en el primer intento, y un éxito en el segundo
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

    // Configuramos 1 reintento (que es el valor por defecto, pero lo hacemos explícito)
    const api = new SmartFetch({ retries: 1 });
    const result = await api.get('/data');

    expect(result).toEqual({ success: true });
    expect(global.fetch).toHaveBeenCalledTimes(2); // Intento original + 1 reintento
  });

  it('3. Debe lanzar un error controlado si excede el Timeout', async () => {
    // Simulamos que fetch lanza un error de tipo AbortError (cancelación por tiempo)
    (global.fetch as jest.Mock).mockRejectedValueOnce({
      name: 'AbortError',
    });

    const api = new SmartFetch({ timeout: 1000 }); // Timeout corto

    // Verificamos que al fallar, lance exactamente nuestro error controlado
    await expect(api.get('/slow-endpoint')).rejects.toThrow(
      'TimeoutError: La petición fue cancelada por exceder el tiempo máximo de espera.'
    );
  });
});