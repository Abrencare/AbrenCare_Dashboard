import { apiRequest } from '../api/client.js';
import { isApiConfigured } from '../api/config.js';

export function useApi() {
  return {
    isConfigured: isApiConfigured(),
    request: apiRequest,
  };
}
