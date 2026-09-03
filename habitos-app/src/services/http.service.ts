import { cleanText } from "@/utilities";

const REQUEST_TIMEOUT_MS = 15000;

// La URL base sale del entorno (ver .env.example). Sin ella la aplicacion no
// hace peticiones: es preferible un error claro a un fetch contra "undefined".
export const API_BASE_URL = cleanText(
  process.env.EXPO_PUBLIC_CARACOL_API_URL ?? ""
).replace(/\/+$/, "");

const MISSING_BASE_URL_MESSAGE =
  "Falta EXPO_PUBLIC_CARACOL_API_URL. Copia .env.example a .env, pon la IP de " +
  "tu maquina en la red local y reinicia con npx expo start -c.";

export interface ApiErrorBody {
  readonly code: number;
  readonly message: string;
}

/**
 * La API DIyS contesta los errores de negocio con estado 2xx y un cuerpo
 * {code, message}, asi que revisar response.ok no alcanza para detectarlos.
 */
export const isApiError = (data: unknown): data is ApiErrorBody =>
  typeof data === "object" &&
  data !== null &&
  !Array.isArray(data) &&
  typeof (data as ApiErrorBody).code === "number" &&
  typeof (data as ApiErrorBody).message === "string";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface PeticionOptions {
  readonly metodo?: Metodo;
  readonly body?: unknown;
  readonly query?: Readonly<Record<string, string>>;
  readonly token?: string | undefined;
}

const armarUrl = (
  endpoint: string,
  query?: Readonly<Record<string, string>>
): string => {
  const base = `${API_BASE_URL}/${endpoint.replace(/^\/+/, "")}`;

  if (!query) {
    return base;
  }

  const parametros = new URLSearchParams(query).toString();

  return parametros.length > 0 ? `${base}?${parametros}` : base;
};

/**
 * Unico punto de salida a la red. Devuelve el dato crudo del backend: darle
 * forma es trabajo de los adapters de cada feature.
 */
export const peticion = async <T>(
  endpoint: string,
  options: PeticionOptions = {}
): Promise<T> => {
  if (!API_BASE_URL) {
    throw new ApiError(MISSING_BASE_URL_MESSAGE, 0);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(armarUrl(endpoint, options.query), {
      method: options.metodo ?? "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      ...(options.body === undefined
        ? {}
        : { body: JSON.stringify(options.body) }),
      signal: controller.signal,
    });

    if (response.status === 401) {
      throw new ApiError("Sesion expirada", 401);
    }

    if (!response.ok) {
      throw new ApiError(`La peticion fallo con estado ${response.status}`, response.status);
    }

    const data: unknown = await response.json();

    if (isApiError(data)) {
      throw new ApiError(data.message, response.status);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("La conexion tardo demasiado. Revisa tu red.", 0);
    }

    throw new ApiError("No se pudo conectar con el servidor", 0);
  } finally {
    clearTimeout(timeout);
  }
};
