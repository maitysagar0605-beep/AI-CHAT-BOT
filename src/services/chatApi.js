import { NativeModules, Platform } from 'react-native';

const DEFAULT_PROXY_PORT = '8787';
const DEFAULT_LOCAL_API_BASE_URL = `http://localhost:${DEFAULT_PROXY_PORT}`;

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, '');
}

function getProxyPort() {
  return process.env.EXPO_PUBLIC_PROXY_PORT || DEFAULT_PROXY_PORT;
}

function getHostFromUrl(value) {
  const match = String(value || '').match(/^[a-z][a-z0-9+.-]*:\/\/([^/:?#]+)/i);
  return match?.[1] || '';
}

function isLoopbackHost(host) {
  return ['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(host);
}

function isPrivateNetworkHost(host) {
  return (
    host === '10.0.2.2' ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^169\.254\./.test(host)
  );
}

function isLoopbackUrl(value) {
  return isLoopbackHost(getHostFromUrl(value));
}

function getNativeDevServerUrl() {
  const scriptUrl = NativeModules.SourceCode?.scriptURL;
  const metroHost = getHostFromUrl(scriptUrl);

  if (!metroHost || isLoopbackHost(metroHost) || !isPrivateNetworkHost(metroHost)) {
    return '';
  }

  return `http://${metroHost}:${getProxyPort()}`;
}

function getBaseUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  if (configuredUrl && (Platform.OS === 'web' || !isLoopbackUrl(configuredUrl))) {
    return trimTrailingSlash(configuredUrl);
  }

  const nativeDevUrl = getNativeDevServerUrl();

  if (nativeDevUrl) {
    return nativeDevUrl;
  }

  return trimTrailingSlash(configuredUrl || DEFAULT_LOCAL_API_BASE_URL);
}

export function getConfiguredApiUrl() {
  return getBaseUrl();
}

export async function requestChatCompletion(messages) {
  const baseUrl = getBaseUrl();
  let response;

  try {
    response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages }),
    });
  } catch {
    throw new Error(
      `Cannot reach the chat server at ${baseUrl}. Start the proxy with npm run server, keep your phone on the same Wi-Fi, and use Expo's LAN connection.`
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || `Request failed with status ${response.status}.`);
  }

  if (!payload?.message?.content) {
    throw new Error('The assistant returned an empty response.');
  }

  return payload.message;
}
