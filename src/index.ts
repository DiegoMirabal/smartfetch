/**
 * Opciones de configuración generales para la instancia de SmartFetch.
 */
export interface SmartFetchConfig {
  /** URL base para todas las peticiones */
  baseURL?: string;
  /** Tiempo máximo de espera en milisegundos antes de cancelar la petición */
  timeout?: number;
  /** Número de reintentos automáticos en caso de error 5xx o de red */
  retries?: number;
  /** Cabeceras por defecto para todas las peticiones */
  headers?: HeadersInit;
}

/**
 * PATRÓN DE DISEÑO: Builder (Creacional)
 * Permite construir de forma fluida y paso a paso la configuración de SmartFetch.
 */
export class SmartFetchBuilder {
  private config: SmartFetchConfig = {};

  /**
   * Configura la URL base para todas las peticiones.
   */
  public setBaseURL(baseURL: string): this {
    this.config.baseURL = baseURL;
    return this;
  }

  /**
   * Configura el tiempo máximo de espera en milisegundos.
   */
  public setTimeout(timeout: number): this {
    this.config.timeout = timeout;
    return this;
  }

  /**
   * Configura la cantidad de reintentos automáticos.
   */
  public setRetries(retries: number): this {
    this.config.retries = retries;
    return this;
  }

  /**
   * Configura las cabeceras por defecto.
   */
  public setHeaders(headers: HeadersInit): this {
    this.config.headers = headers;
    return this;
  }

  /**
   * Construye y retorna la instancia final de SmartFetch.
   */
  public build(): SmartFetch {
    return new SmartFetch(this.config);
  }
}

/**
 * PATRÓN DE DISEÑO: Wrapper / Decorator (Estructural)
 * Envuelve la API nativa fetch de JavaScript agregando capacidades avanzadas
 * de resiliencia (timeout y reintentos automáticos).
 */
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
   */
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = this.config.baseURL ? `${this.config.baseURL}${endpoint}` : endpoint;
    const maxRetries = this.config.retries ?? 1;
    let attempts = 0;

    while (attempts <= maxRetries) {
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

        if (!response.ok) {
          if (response.status >= 500 && response.status < 600) {
            throw new Error(`ServerError: ${response.status}`);
          }
          throw new Error(`HTTPError: ${response.status}`);
        }

        return await response.json();

      } catch (error: any) {
        clearTimeout(timeoutId);

        const isAbortError = error?.name === 'AbortError';
        const isNetworkError = error?.name === 'TypeError' || error?.message?.includes('fetch');
        const isServerError = error?.message?.startsWith('ServerError');

        if (isAbortError) {
          throw new Error('TimeoutError: La petición fue cancelada por exceder el tiempo máximo de espera.');
        }

        if (attempts >= maxRetries || (!isNetworkError && !isServerError)) {
          throw error;
        }

        attempts++;
      }
    }

    throw new Error('Error inesperado en SmartFetch');
  }

  // ==========================================
  // MÉTODOS HTTP EXPUESTOS
  // ==========================================

  public get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  public post<T>(endpoint: string, body: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  public put<T>(endpoint: string, body: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  public patch<T>(endpoint: string, body: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  public delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}