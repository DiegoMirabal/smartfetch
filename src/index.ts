 //Opciones de configuración generales para la instancia de SmartFetch.
 export interface SmartFetchConfig {
    baseURL?: string;
    timeout?: number;
    retries?: number;
    headers?: HeadersInit;
}

 //Clase principal que actúa como wrapper avanzado de fetch.
export class SmartFetch {
  private config: SmartFetchConfig;

  /**
   * Crea una nueva instancia de SmartFetch.
   * @param {SmartFetchConfig} config - Configuración inicial.
   */
  constructor(config: SmartFetchConfig = {}) {
    this.config = {
      retries: 1, // Por defecto realizará un solo intento
      timeout: 8000, // 8 segundos por defecto
      ...config,
    };
  }

  /**
   * Método principal que encapsula la lógica de fetch, timeouts y reintentos.
   * @param {string} endpoint - Ruta o URL a consultar.
   * @param {RequestInit} options - Opciones nativas de fetch.
   * @returns {Promise<T>} Promesa con la respuesta de la petición.
   */
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = this.config.baseURL ? `${this.config.baseURL}${endpoint}` : endpoint;
    const maxRetries = this.config.retries ?? 1;
    let attempts = 0;

    while (attempts <= maxRetries) {
      // Configuramos el Timeout usando AbortController
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            ...this.config.headers,
            ...options.headers,
          },
        });

        clearTimeout(timeoutId);

        // Si no es exitoso, verificamos si es error 5xx para forzar el reintento
        if (!response.ok) {
          if (response.status >= 500 && response.status < 600) {
            throw new Error(`ServerError: ${response.status}`);
          }
          // Errores 4xx (cliente) no se reintentan, se lanzan directo
          throw new Error(`HTTPError: ${response.status}`);
        }

        return await response.json();

      } catch (error: any) {
        clearTimeout(timeoutId);

        // Validamos el tipo de error
        const isAbortError = error?.name === 'AbortError';
        const isNetworkError = error?.name === 'TypeError' || error?.message?.includes('fetch');
        const isServerError = error?.message?.startsWith('ServerError');

        // Lanzar error controlado si se excedió el tiempo
        if (isAbortError) {
          throw new Error('TimeoutError: La petición fue cancelada por exceder el tiempo máximo de espera.');
        }

        // Si alcanzamos el máximo de intentos, o si el error NO es de red ni de servidor, lanzamos el error
        if (attempts >= maxRetries || (!isNetworkError && !isServerError)) {
          throw error;
        }

        // Incrementamos el contador para el próximo reintento
        attempts++;
      }
    }

    throw new Error('Error inesperado en SmartFetch');
  }

// MÉTODOS HTTP 
 
  // petición GET.
    public get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // petición POST.
    public post<T>(endpoint: string, body: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // petición PUT.
  public put<T>(endpoint: string, body: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // petición PATCH.
  public patch<T>(endpoint: string, body: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  //Realiza una petición DELETE.
   public delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}