import { Platform } from 'react-native';

const DEFAULT_API_BASE_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_BASE_URL;

export type LoginRequest = {
  email: string;
  password: string;
  /** label in the list of signed-in devices, e.g. "iPhone" */
  device_name?: string;
};

export type RegisterRequest = LoginRequest & {
  first_name: string;
  last_name: string;
  phone_number?: string | null;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  /** from /auth/login and /auth/refresh: keep it in secure storage; each use gives a new one */
  refresh_token?: string | null;
  /** seconds until access_token expires */
  expires_in?: number | null;
};

/** A device signed in to the account (Settings > Signed-in devices). */
export type SessionResponse = {
  session_id: number;
  device_name: string | null;
  created_at: string;
  last_used_at: string | null;
  /** the device asking */
  current: boolean;
};

export type UserResponse = {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  account_status: boolean;
  created_at: string;
};

export type CaseResponse = {
  case_id: number;
  user_id: number;
  case_title: string;
  description: string | null;
  creation_date: string;
  status: string | null;
};

export type IncidentType =
  | 'verbal'
  | 'physical'
  | 'psychological'
  | 'financial'
  | 'sexual'
  | 'stalking'
  | 'other';

export type IncidentResponse = {
  incident_id: number;
  case_id: number;
  incident_date: string | null;
  incident_time: string | null;
  location: string | null;
  incident_type: IncidentType | null;
  description: string | null;
  creation_date: string;
  /** the case's hidden "Not grouped yet" incident */
  is_ungrouped?: boolean;
};

export type IncidentCreateRequest = {
  case_id: number;
  incident_date?: string | null;
  incident_time?: string | null;
  location?: string | null;
  incident_type?: IncidentType | null;
  description?: string | null;
};

export type EvidenceResponse = {
  evidence_id: number;
  incident_id: number;
  user_id: number;
  evidence_type_id: number;
  file_name: string;
  evidence_location: string | null;
  evidence_imei: string | null;
  evidence_device: string | null;
  evidence_activation: string | null;
  file_path: string;
  file_hash: string;
  timestamp_token: string | null;
  timestamp_authority: string | null;
  timestamp_status: string | null;
  timestamp_hash_algorithm: string | null;
  timestamp_message_imprint: string | null;
  timestamp_nonce: string | null;
  timestamp_time: string | null;
  created_at: string;
  description: string | null;
};

export type EvidenceTypeResponse = {
  evidence_type_id: number;
  type_name: string;
  description: string | null;
};

export type EvidenceDownloadResponse = {
  status: 'success';
  message: string;
  data: string;
};

export type UploadEvidenceRequest = {
  incident_id: number;
  evidence_type_id: number;
  file: {
    blob?: Blob;
    uri?: string;
    name: string;
    type: string;
  };
  description?: string | null;
  evidence_location?: string | null;
  evidence_imei?: string | null;
  evidence_device?: string | null;
  evidence_activation?: string | null;
};

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

/**
 * The new app (nura/auth) sets this: it returns a valid access token, refreshing it when needed,
 * and with `force` always gets a new one. Without it, requests use the token from setAuthToken.
 */
type TokenProvider = (force?: boolean) => Promise<string | null>;
let tokenProvider: TokenProvider | null = null;

export function setTokenProvider(provider: TokenProvider | null) {
  tokenProvider = provider;
}

/** An error from the API, with its HTTP status (0 = the API could not be reached). */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function apiRequest<TResponse>(
  path: string,
  options: RequestInit = {},
  config: { jsonContentType?: boolean; auth?: boolean } = { jsonContentType: true }
): Promise<TResponse> {
  const useAuth = config.auth !== false;

  const send = async (forceRefresh: boolean) => {
    const token = useAuth ? (tokenProvider ? await tokenProvider(forceRefresh) : authToken) : null;
    try {
      return await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
          Accept: 'application/json',
          ...(config.jsonContentType ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
      });
    } catch {
      throw new ApiError('Could not reach the server.', 0);
    }
  };

  let response = await send(false);
  // An access token can expire between check and use: refresh once and try again.
  if (response.status === 401 && useAuth && tokenProvider) {
    response = await send(true);
  }

  const bodyText = await response.text();
  let data: any = null;
  try {
    data = bodyText ? JSON.parse(bodyText) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : 'Something went wrong. Please try again.';

    throw new ApiError(message, response.status);
  }

  return data as TResponse;
}

export async function login(payload: LoginRequest) {
  const tokenResponse = await apiRequest<TokenResponse>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify(payload) },
    { jsonContentType: true, auth: false }
  );

  setAuthToken(tokenResponse.access_token);
  return tokenResponse;
}

/** Swaps a refresh token for a new access token and a new refresh token. */
export function refreshSession(refreshToken: string) {
  return apiRequest<TokenResponse>(
    '/auth/refresh',
    { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) },
    { jsonContentType: true, auth: false }
  );
}

/** Signs this device out on the server. */
export function logout(refreshToken: string) {
  return apiRequest<null>(
    '/auth/logout',
    { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) },
    { jsonContentType: true, auth: false }
  );
}

export function listSessions() {
  return apiRequest<SessionResponse[]>('/auth/sessions');
}

/** Signs one of the account's devices out, e.g. a lost or taken phone. */
export function endSession(sessionId: number) {
  return apiRequest<null>(`/auth/sessions/${sessionId}`, { method: 'DELETE' });
}

export function register(payload: RegisterRequest) {
  return apiRequest<UserResponse>(
    '/auth/register',
    { method: 'POST', body: JSON.stringify(payload) },
    { jsonContentType: true, auth: false }
  );
}

export function getCurrentUser() {
  return apiRequest<UserResponse>('/auth/me');
}

export function getCases() {
  return apiRequest<CaseResponse[]>('/cases/');
}

export function listIncidents(caseId: number) {
  console.log("Loading incidents for case", caseId);
 
  return apiRequest<IncidentResponse[]>(
    `/incidents/?case_id=${caseId}`
  );
}

export function getIncident(incidentId: number) {
  return apiRequest<IncidentResponse>(`/incidents/${incidentId}`);

}

export function createIncident(payload: IncidentCreateRequest) {
  return apiRequest<IncidentResponse>('/incidents/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getEvidenceTypes() {
  return apiRequest<EvidenceTypeResponse[]>('/evidence/types/');
}

export function listIncidentEvidence(incidentId: number) {
  return apiRequest<EvidenceResponse[]>(`/evidence/?incident_id=${incidentId}`);
}

function appendOptionalFormValue(formData: FormData, key: string, value?: string | null) {
  if (value) {
    formData.append(key, value);
  }
}

export function uploadEvidence(payload: UploadEvidenceRequest) {
  const formData = new FormData();

  formData.append('incident_id', String(payload.incident_id));
  formData.append('evidence_type_id', String(payload.evidence_type_id));

  if (payload.file.blob) {
    formData.append('file', payload.file.blob, payload.file.name);
  } else if (payload.file.uri) {
    formData.append('file', {
      uri: payload.file.uri,
      name: payload.file.name,
      type: payload.file.type,
    } as unknown as Blob);
  } else {
    throw new Error('Evidence file is missing.');
  }

  appendOptionalFormValue(formData, 'description', payload.description);
  appendOptionalFormValue(formData, 'evidence_location', payload.evidence_location);
  appendOptionalFormValue(formData, 'evidence_imei', payload.evidence_imei);
  appendOptionalFormValue(formData, 'evidence_device', payload.evidence_device);
  appendOptionalFormValue(formData, 'evidence_activation', payload.evidence_activation);

  return apiRequest<EvidenceResponse>(
    '/evidence/',
    {
      method: 'POST',
      body: formData,
    },
    { jsonContentType: false }
  );
}

export function downloadEvidence(evidenceId: number) {
  return apiRequest<EvidenceDownloadResponse>(`/evidence/${evidenceId}/download`);
}
