import { SmartFetch, SmartFetchBuilder } from './index';

global.fetch = jest.fn();

describe('SmartFetch Core Features', () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it('1. Debe realizar una petición GET exitosa', async () => {
    const mockData = { id: 1, name: 'Diego' };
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
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

    const api = new SmartFetch({ retries: 1 });
    const result = await api.get('/data');

    expect(result).toEqual({ success: true });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('3. Debe lanzar un error controlado si excede el Timeout', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce({ name: 'AbortError' });

    const api = new SmartFetch({ timeout: 1000 });

    await expect(api.get('/slow-endpoint')).rejects.toThrow(
      'TimeoutError: La petición fue cancelada por exceder el tiempo máximo de espera.'
    );
  });

  it('4. Debe instanciar correctamente la clase utilizando el Patrón Builder', () => {
    const api = new SmartFetchBuilder()
      .setBaseURL('https://api.test.com')
      .setTimeout(3000)
      .setRetries(2)
      .build();

    expect(api).toBeInstanceOf(SmartFetch);
  });
});