import JSZip from 'jszip';

const CLOUD_SETTINGS_KEY = 'fhp_cloud_settings_v1';
const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i;
export const DEFAULT_GOOGLE_CLIENT_ID = '1061905446657-a8qontau11bbj658t7jk3q4r7i6m54fa.apps.googleusercontent.com';
export const DEFAULT_MICROSOFT_CLIENT_ID = '499ba759-9a52-42e0-b773-6913f1d024ea';

export function getCloudSettings() {
  try {
    const raw = localStorage.getItem(CLOUD_SETTINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      ...parsed,
      googleClientId: (parsed && parsed.googleClientId) || DEFAULT_GOOGLE_CLIENT_ID,
      microsoftClientId: (parsed && parsed.microsoftClientId) || DEFAULT_MICROSOFT_CLIENT_ID
    };
  } catch {
    return {
      googleClientId: DEFAULT_GOOGLE_CLIENT_ID,
      microsoftClientId: DEFAULT_MICROSOFT_CLIENT_ID
    };
  }
}

export function saveCloudSettings(partial) {
  const next = { ...getCloudSettings(), ...partial };
  try {
    localStorage.setItem(CLOUD_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') return resolve();
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => {
      s.dataset.loaded = '1';
      resolve();
    };
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function isImageFile(name, mimeType) {
  return IMAGE_EXT_RE.test(name || '') || Boolean(mimeType && mimeType.startsWith('image/'));
}

/* ============================================================================
   1. GOOGLE DRIVE & GOOGLE PHOTOS
   ============================================================================ */

const GOOGLE_TOKEN_CACHE_KEY = 'fhp_gdrive_token_cache_v1';
const GOOGLE_ACCOUNT_HINT_KEY = 'fhp_gdrive_account_hint_v1';
const _silentRefreshInFlight = new Map();
let _memoryGoogleToken = null;

function matchGoogleScope(have, requiredScope) {
  if (!requiredScope || have === requiredScope) return true;
  if (requiredScope === 'https://www.googleapis.com/auth/drive.readonly' && String(have || '').includes('https://www.googleapis.com/auth/drive')) {
    return true;
  }
  return false;
}

function readGoogleTokenStore() {
  if (_memoryGoogleToken && _memoryGoogleToken.byScope) return _memoryGoogleToken;
  try {
    let raw = localStorage.getItem(GOOGLE_TOKEN_CACHE_KEY);
    let fromSession = false;
    if (!raw) {
      raw = sessionStorage.getItem(GOOGLE_TOKEN_CACHE_KEY);
      fromSession = Boolean(raw);
    }
    if (raw) {
      const parsed = JSON.parse(raw);
      let normalized = null;
      if (parsed && parsed.byScope && typeof parsed.byScope === 'object') {
        normalized = parsed;
      } else if (parsed && parsed.token && parsed.expiresAt) {
        normalized = { byScope: { [parsed.scope || 'default']: parsed } };
      }
      if (normalized) {
        _memoryGoogleToken = normalized;
        if (fromSession) {
          try {
            localStorage.setItem(GOOGLE_TOKEN_CACHE_KEY, JSON.stringify(normalized));
            sessionStorage.removeItem(GOOGLE_TOKEN_CACHE_KEY);
          } catch {
            // ignore migration storage errors
          }
        }
        return normalized;
      }
    }
  } catch {
    // ignore storage errors
  }
  return { byScope: {} };
}

function saveGoogleTokenCache(token, scope, expiresInSec = 3500) {
  const store = readGoogleTokenStore();
  const key = scope || 'default';
  const rec = {
    token,
    scope: key,
    expiresAt: Date.now() + Math.max(60, Number(expiresInSec) || 3500) * 1000
  };
  store.byScope[key] = rec;
  _memoryGoogleToken = store;
  try {
    localStorage.setItem(GOOGLE_TOKEN_CACHE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
  return rec;
}

export function getCachedGoogleToken(requiredScope = 'https://www.googleapis.com/auth/drive.readonly') {
  const store = readGoogleTokenStore();
  const entries = Object.values(store.byScope || {});
  const now = Date.now();
  for (let i = 0; i < entries.length; i++) {
    const cached = entries[i];
    if (!cached || !cached.token) continue;
    if (cached.expiresAt - now <= 120_000) continue;
    if (matchGoogleScope(cached.scope || '', requiredScope)) return cached.token;
  }
  return '';
}

export function getGoogleTokenExpiresAt(requiredScope = 'https://www.googleapis.com/auth/drive.readonly') {
  const store = readGoogleTokenStore();
  const entries = Object.values(store.byScope || {});
  let maxExp = 0;
  for (let i = 0; i < entries.length; i++) {
    const cached = entries[i];
    if (!cached || !cached.token || !cached.expiresAt) continue;
    if (matchGoogleScope(cached.scope || '', requiredScope)) {
      maxExp = Math.max(maxExp, Number(cached.expiresAt) || 0);
    }
  }
  return maxExp;
}

export function getGoogleAccountHint() {
  try {
    const raw = localStorage.getItem(GOOGLE_ACCOUNT_HINT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.email || parsed.displayName)) return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveGoogleAccountHint(info) {
  const email = String(info?.email || '').trim();
  const displayName = String(info?.displayName || '').trim();
  if (!email && !displayName) return null;
  const payload = { email, displayName, savedAt: Date.now() };
  try {
    localStorage.setItem(GOOGLE_ACCOUNT_HINT_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  return payload;
}

async function fetchAndSaveGoogleDriveUserHint(token) {
  if (!token) return null;
  try {
    const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(displayName,emailAddress)', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return saveGoogleAccountHint({
      email: data?.user?.emailAddress,
      displayName: data?.user?.displayName
    });
  } catch {
    return null;
  }
}

export function clearCachedGoogleToken(scope = '') {
  if (!scope) {
    _memoryGoogleToken = null;
    try {
      localStorage.removeItem(GOOGLE_TOKEN_CACHE_KEY);
      sessionStorage.removeItem(GOOGLE_TOKEN_CACHE_KEY);
    } catch {
      // ignore
    }
    return;
  }
  const store = readGoogleTokenStore();
  if (store.byScope && store.byScope[scope]) {
    delete store.byScope[scope];
    _memoryGoogleToken = store;
    try {
      localStorage.setItem(GOOGLE_TOKEN_CACHE_KEY, JSON.stringify(store));
    } catch {
      // ignore
    }
  }
}

export async function tryRefreshGoogleTokenSilently(
  clientId,
  scope = 'https://www.googleapis.com/auth/drive.readonly',
  timeoutMs = 8000,
  options = {}
) {
  const cleanId = String(clientId || '').trim();
  if (!cleanId) return '';

  const forceRefresh = Boolean(options && options.forceRefresh);
  if (forceRefresh) {
    clearCachedGoogleToken(scope);
  } else {
    const existing = getCachedGoogleToken(scope);
    if (existing && getGoogleTokenExpiresAt(scope) - Date.now() > 12 * 60 * 1000) {
      return existing;
    }
  }

  const inflightKey = `${cleanId}::${scope || 'default'}::${forceRefresh ? 'force' : 'soft'}`;
  if (_silentRefreshInFlight.has(inflightKey)) {
    return _silentRefreshInFlight.get(inflightKey);
  }

  const promise = (async () => {
    try {
      await loadScriptOnce('https://accounts.google.com/gsi/client');
      if (!window.google?.accounts?.oauth2) return '';
      const savedHint = getGoogleAccountHint()?.email || '';
      return await new Promise((resolve) => {
        let settled = false;
        const finish = (tok) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(tok || '');
        };
        const timer = setTimeout(() => finish(''), Math.max(1500, Number(timeoutMs) || 8000));
        try {
          const client = window.google.accounts.oauth2.initTokenClient({
            client_id: cleanId,
            scope,
            ...(savedHint ? { hint: savedHint } : {}),
            callback: (resp) => {
              if (resp?.error || !resp?.access_token) {
                finish('');
                return;
              }
              saveGoogleTokenCache(resp.access_token, scope, resp.expires_in);
              if (String(scope || '').includes('/auth/drive')) {
                fetchAndSaveGoogleDriveUserHint(resp.access_token).catch(() => {});
              }
              finish(resp.access_token);
            },
            error_callback: () => finish('')
          });
          client.requestAccessToken({ prompt: 'none' });
        } catch {
          finish('');
        }
      });
    } catch {
      return '';
    } finally {
      _silentRefreshInFlight.delete(inflightKey);
    }
  })();

  _silentRefreshInFlight.set(inflightKey, promise);
  return promise;
}

function formatGoogleAuthError(rawMsg) {
  const msg = String(rawMsg || 'Google sign-in cancelled.');
  const origin = typeof window !== 'undefined' && window.location ? window.location.origin : '';
  const host = typeof window !== 'undefined' && window.location ? window.location.hostname : '';
  if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
    return 'Google Sign-In cannot run from a local file:// page. Open https://jviola60.github.io/family-history-photos/ instead.';
  }
  if (/origin_mismatch/i.test(msg) || ((host === 'localhost' || host === '127.0.0.1') && /popup_closed|cancelled|access_denied|error/i.test(msg))) {
    return `${msg} — Google Sign-In only allows registered web addresses (origin_mismatch). Use https://jviola60.github.io/family-history-photos/ or add ${origin} under "Authorized JavaScript origins" in Google Cloud Console.`;
  }
  if (/access_denied|org_internal|unverified/i.test(msg)) {
    return `${msg} — If using another Google account while the app is in Testing mode, add that email under "Test users" or click "Publish App" under Google Auth Platform → Audience in Google Cloud Console.`;
  }
  return msg;
}

export async function requestGoogleToken(clientId, scope, opts = {}) {
  const cleanId = String(clientId || '').trim();
  if (!cleanId) throw new Error('Please enter your Google OAuth Client ID first.');

  if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
    throw new Error('Google Sign-In cannot run from a local file:// page. Open https://jviola60.github.io/family-history-photos/ instead.');
  }

  if (!opts.forcePrompt) {
    const cached = getCachedGoogleToken(scope);
    if (cached) return cached;
  }

  await loadScriptOnce('https://accounts.google.com/gsi/client');
  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Sign-In library failed to load.');
  }

  const savedHint = getGoogleAccountHint()?.email || '';

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: cleanId,
      scope,
      ...(savedHint ? { hint: savedHint } : {}),
      callback: (resp) => {
        if (resp?.error) {
          reject(new Error(formatGoogleAuthError(resp.error_description || resp.error || 'Google sign-in cancelled.')));
          return;
        }
        if (!resp?.access_token) {
          reject(new Error('No Google access token returned.'));
          return;
        }
        saveGoogleTokenCache(resp.access_token, scope, resp.expires_in);
        if (String(scope || '').includes('/auth/drive')) {
          fetchAndSaveGoogleDriveUserHint(resp.access_token).catch(() => {});
        }
        resolve(resp.access_token);
      },
      error_callback: (err) => {
        reject(new Error(formatGoogleAuthError(err?.message || err?.type || 'Google sign-in cancelled.')));
      }
    });
    client.requestAccessToken({ prompt: opts.forcePrompt ? 'consent' : '' });
  });
}

function makeCloudAbortError(msg = 'Aborted') {
  const err = new Error(msg);
  err.name = 'AbortError';
  return err;
}

function sleepCloudAbortable(ms, signal) {
  if (!signal) return new Promise((r) => setTimeout(r, ms));
  if (signal.aborted) return Promise.reject(makeCloudAbortError());
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(makeCloudAbortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function parseCloudRetryAfterMs(res, attempt, baseMs = 800) {
  const hdr = res?.headers?.get?.('Retry-After');
  if (hdr) {
    const sec = Number(hdr);
    if (Number.isFinite(sec) && sec > 0) return Math.min(30000, sec * 1000);
    const dt = Date.parse(hdr);
    if (Number.isFinite(dt) && dt > Date.now()) return Math.min(30000, dt - Date.now());
  }
  return Math.min(12000, baseMs * Math.pow(2, attempt)) + Math.floor(Math.random() * 400);
}

async function fetchCloudWithTimeout(url, options = {}, timeoutMs = 45000, externalSignal = null) {
  if (externalSignal?.aborted) throw makeCloudAbortError();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const onExtAbort = () => ctrl?.abort();
  if (externalSignal && ctrl) {
    externalSignal.addEventListener('abort', onExtAbort, { once: true });
  }
  const timer = ctrl ? setTimeout(() => ctrl.abort(), Math.max(1000, timeoutMs)) : null;
  try {
    return await fetch(url, ctrl ? { ...options, signal: ctrl.signal } : options);
  } finally {
    if (timer) clearTimeout(timer);
    if (externalSignal && ctrl) externalSignal.removeEventListener('abort', onExtAbort);
  }
}

async function isDriveRateLimit403Cloud(res) {
  if (!res || res.status !== 403) return false;
  try {
    const text = await res.clone().text();
    return /rateLimitExceeded|userRateLimitExceeded|sharingRateLimitExceeded/i.test(text);
  } catch {
    return false;
  }
}

async function fetchDriveWithRetry(url, token, attempt = 0, externalSignal = null) {
  if (externalSignal?.aborted) throw makeCloudAbortError();
  let res;
  try {
    res = await fetchCloudWithTimeout(
      url,
      { headers: { Authorization: `Bearer ${token}` } },
      90000,
      externalSignal
    );
  } catch (netErr) {
    if (externalSignal?.aborted) throw netErr;
    if (attempt < 3) {
      const waitMs = [800, 1800, 3500][attempt] || 2000;
      await sleepCloudAbortable(waitMs, externalSignal);
      return fetchDriveWithRetry(url, token, attempt + 1, externalSignal);
    }
    throw netErr;
  }
  if (res.status === 401) {
    clearCachedGoogleToken('https://www.googleapis.com/auth/drive.readonly');
    clearCachedGoogleToken('https://www.googleapis.com/auth/drive');
    const err = new Error('Google Drive session expired — please reconnect Google Drive.');
    err.status = 401;
    throw err;
  }
  const retry403 = res.status === 403 ? await isDriveRateLimit403Cloud(res) : false;
  if ((res.status === 429 || retry403 || res.status >= 500) && attempt < 3) {
    const waitMs = parseCloudRetryAfterMs(res, attempt, 800);
    await sleepCloudAbortable(waitMs, externalSignal);
    return fetchDriveWithRetry(url, token, attempt + 1, externalSignal);
  }
  return res;
}

export async function downloadGoogleDriveFile(token, fileRec, signal = null) {
  const fileId = fileRec?.cloudId || fileRec?.id;
  if (!fileId) throw new Error('Missing Google Drive file ID.');
  const dl = await fetchDriveWithRetry(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    token,
    0,
    signal
  );
  if (!dl.ok) {
    const err = new Error(`Failed to download ${fileRec?.name || fileId} (${dl.status})`);
    err.status = dl.status;
    throw err;
  }
  const blob = await dl.blob();
  const modMs = fileRec?.lastModified || Date.now();
  const file = new File([blob], fileRec?.name || `drive_${fileId}.jpg`, {
    type: blob.type || fileRec?.type || 'image/jpeg',
    lastModified: modMs
  });
  if (fileRec?.webkitRelativePath) {
    try {
      Object.defineProperty(file, 'webkitRelativePath', {
        value: fileRec.webkitRelativePath,
        configurable: true
      });
    } catch {
      // ignore if non-configurable
    }
  }
  return file;
}

export async function fetchGoogleDriveThumbnailLinks(token, fileIds, options = {}) {
  const uniqueIds = Array.from(new Set((fileIds || []).map((id) => String(id || '').trim()).filter(Boolean)));
  const resultMap = new Map();
  if (!token || uniqueIds.length === 0) return resultMap;

  const onEach = typeof options.onEach === 'function' ? options.onEach : null;
  const concurrency = Math.min(6, uniqueIds.length);
  let cursor = 0;

  const workers = Array.from({ length: concurrency }, async () => {
    while (cursor < uniqueIds.length) {
      const fileId = uniqueIds[cursor++];
      try {
        const res = await fetchDriveWithRetry(
          `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,thumbnailLink&supportsAllDrives=true`,
          token
        );
        if (!res.ok) continue;
        const data = await res.json();
        const link = (data && data.thumbnailLink) ? String(data.thumbnailLink) : '';
        if (link) {
          resultMap.set(fileId, link);
          if (onEach) onEach(fileId, link);
        }
      } catch (err) {
        if (String(err && err.message || '').includes('session expired')) {
          throw err;
        }
      }
    }
  });

  await Promise.all(workers);
  return resultMap;
}

export async function listGoogleDriveFolders(token, parentId = 'root') {
  const q = `'${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)&orderBy=name&pageSize=200&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const res = await fetchDriveWithRetry(url, token);
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Google Drive folder list failed (${res.status}): ${errText || res.statusText}`);
  }
  const data = await res.json();
  return data.files || [];
}

export async function listSharedWithMeDriveFolders(token) {
  const q = "sharedWithMe = true and mimeType = 'application/vnd.google-apps.folder' and trashed = false";
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,owners(displayName))&orderBy=name&pageSize=200&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const res = await fetchDriveWithRetry(url, token);
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Shared Google Drive folder list failed (${res.status}): ${errText || res.statusText}`);
  }
  const data = await res.json();
  return data.files || [];
}

export async function scanGoogleDriveAllImages(token, options = {}) {
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const shouldStop = typeof options.shouldStop === 'function' ? options.shouldStop : () => false;
  const includeFolders = options.includeFolders !== false;

  const folderMap = new Map();
  let foldersFound = 0;
  let pagesFetched = 0;
  const rawItems = [];
  const seenIds = new Set();

  const publishProgress = (phase, sampleName = '') => {
    if (!onProgress) return;
    onProgress({
      phase,
      photosFound: rawItems.length,
      foldersFound,
      pagesFetched,
      sampleName
    });
  };

  const fetchFolderStream = async () => {
    if (!includeFolders) return;
    let fPageToken = '';
    do {
      if (shouldStop()) break;
      const params = new URLSearchParams({
        q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false",
        fields: 'nextPageToken,files(id,name,parents)',
        pageSize: '1000',
        supportsAllDrives: 'true',
        includeItemsFromAllDrives: 'true'
      });
      if (fPageToken) params.set('pageToken', fPageToken);
      const res = await fetchDriveWithRetry(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, token);
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Google Drive folder index failed (${res.status}): ${errText || res.statusText}`);
      }
      const data = await res.json();
      const files = data.files || [];
      for (let i = 0; i < files.length; i++) {
        const fl = files[i];
        folderMap.set(fl.id, { name: fl.name || 'Folder', parentId: (fl.parents && fl.parents[0]) || '' });
        foldersFound++;
      }
      pagesFetched++;
      fPageToken = data.nextPageToken || '';
      publishProgress('folders');
    } while (fPageToken);
  };

  const imageQueries = [
    "mimeType = 'image/jpeg' and modifiedTime < '2016-01-01T00:00:00Z' and trashed = false",
    "mimeType = 'image/jpeg' and modifiedTime >= '2016-01-01T00:00:00Z' and modifiedTime < '2020-01-01T00:00:00Z' and trashed = false",
    "mimeType = 'image/jpeg' and modifiedTime >= '2020-01-01T00:00:00Z' and modifiedTime < '2023-01-01T00:00:00Z' and trashed = false",
    "mimeType = 'image/jpeg' and modifiedTime >= '2023-01-01T00:00:00Z' and trashed = false",
    "mimeType contains 'image/' and mimeType != 'image/jpeg' and trashed = false"
  ];

  const fetchImageStream = async (q) => {
    let pageToken = '';
    do {
      if (shouldStop()) break;
      const params = new URLSearchParams({
        q,
        fields: 'nextPageToken,files(id,name,description,mimeType,size,modifiedTime,thumbnailLink,parents,md5Checksum)',
        pageSize: '1000',
        supportsAllDrives: 'true',
        includeItemsFromAllDrives: 'true'
      });
      if (pageToken) params.set('pageToken', pageToken);

      const res = await fetchDriveWithRetry(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, token);
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Google Drive image scan failed (${res.status}): ${errText || res.statusText}`);
      }
      const data = await res.json();
      const files = data.files || [];
      let sampleName = '';

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        if (!f || !f.name || !f.id || seenIds.has(f.id)) continue;
        seenIds.add(f.id);
        if (!sampleName) sampleName = f.name;
        const parentId = (f.parents && f.parents[0]) || '';
        const modMs = f.modifiedTime ? new Date(f.modifiedTime).getTime() : Date.now();
        rawItems.push({
          parentId,
          rec: {
            isCloudFile: true,
            provider: 'gdrive',
            source: 'gdrive',
            cloudId: f.id,
            id: f.id,
            name: f.name,
            description: f.description || '',
            size: Number(f.size) || 0,
            type: f.mimeType || 'image/jpeg',
            lastModified: modMs,
            thumbnailLink: f.thumbnailLink || '',
            md5Checksum: f.md5Checksum || '',
            path: 'My Drive',
            webkitRelativePath: `My Drive/${f.name}`
          }
        });
      }

      pagesFetched++;
      pageToken = data.nextPageToken || '';
      publishProgress('images', sampleName);
    } while (pageToken);
  };

  await Promise.all([
    fetchFolderStream(),
    ...imageQueries.map((q) => fetchImageStream(q))
  ]);

  const pathMemo = new Map();
  const resolveFolderPath = (parentId) => {
    if (!parentId) return 'My Drive';
    if (pathMemo.has(parentId)) return pathMemo.get(parentId);
    const parts = [];
    const seen = new Set();
    let cur = parentId;
    while (cur && !seen.has(cur) && parts.length < 12) {
      seen.add(cur);
      const info = folderMap.get(cur);
      if (!info) break;
      parts.unshift(info.name);
      cur = info.parentId;
    }
    const resolved = parts.length > 0 ? `My Drive / ${parts.join(' / ')}` : 'My Drive';
    pathMemo.set(parentId, resolved);
    return resolved;
  };

  const results = new Array(rawItems.length);
  for (let i = 0; i < rawItems.length; i++) {
    const item = rawItems[i];
    const folderPath = resolveFolderPath(item.parentId);
    item.rec.path = folderPath;
    item.rec.webkitRelativePath = `${folderPath}/${item.rec.name}`;
    results[i] = item.rec;
  }

  return results;
}

export async function searchGoogleDriveImages(token, rawQueryTerms, options = {}) {
  const terms = Array.isArray(rawQueryTerms)
    ? rawQueryTerms.map((t) => String(t || '').trim()).filter(Boolean)
    : [String(rawQueryTerms || '').trim()].filter(Boolean);
  if (terms.length === 0) return [];

  const escDriveTerm = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const nameClauses = terms.slice(0, 6).map((t) => {
    const clean = escDriveTerm(t);
    return `(name contains '${clean}' or fullText contains '${clean}')`;
  });
  const q = `mimeType contains 'image/' and trashed = false and (${nameClauses.join(' or ')})`;
  const params = new URLSearchParams({
    q,
    fields: 'files(id,name,description,mimeType,size,modifiedTime,thumbnailLink,parents)',
    pageSize: String(Math.min(200, Math.max(10, Number(options.limit) || 80))),
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true'
  });

  const res = await fetchDriveWithRetry(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, token);
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Google Drive search failed (${res.status}): ${errText || res.statusText}`);
  }
  const data = await res.json();
  const files = data.files || [];
  return files
    .filter((f) => f && isImageFile(f.name, f.mimeType))
    .map((f) => {
      const modMs = f.modifiedTime ? new Date(f.modifiedTime).getTime() : Date.now();
      const rec = {
        isCloudFile: true,
        provider: 'gdrive',
        source: 'gdrive',
        cloudId: f.id,
        id: f.id,
        name: f.name,
        description: f.description || '',
        size: Number(f.size) || 0,
        type: f.mimeType || 'image/jpeg',
        lastModified: modMs,
        thumbnailLink: f.thumbnailLink || '',
        path: 'Google Drive Search',
        webkitRelativePath: `Google Drive/${f.name}`
      };
      rec.fetchFile = () => downloadGoogleDriveFile(token, rec);
      return rec;
    });
}

export async function scanGoogleDriveFolder(token, folderId = 'root', folderName = 'Google Drive', onProgress = null) {
  const results = [];
  const queue = [{ id: folderId, path: folderName }];
  const visitedFolders = new Set([folderId]);
  const seenFileIds = new Set();
  let foldersScanned = 0;
  let activeWorkers = 0;
  const waiters = [];
  const wakeWaiters = () => {
    while (waiters.length > 0) {
      const w = waiters.shift();
      if (w) w();
    }
  };

  const worker = async () => {
    while (true) {
      const current = queue.shift();
      if (!current) {
        if (activeWorkers === 0) {
          wakeWaiters();
          return;
        }
        await new Promise((resolve) => waiters.push(resolve));
        continue;
      }
      activeWorkers++;
      try {
        const myFolderIdx = ++foldersScanned;
        let pageToken = '';

        do {
          const q = current.id === '__shared_with_me__'
            ? 'sharedWithMe = true and trashed = false'
            : `'${current.id}' in parents and trashed = false`;
          const params = new URLSearchParams({
            q,
            fields: 'nextPageToken,files(id,name,description,mimeType,size,modifiedTime,thumbnailLink,md5Checksum,shortcutDetails(targetId,targetMimeType))',
            pageSize: '1000',
            supportsAllDrives: 'true',
            includeItemsFromAllDrives: 'true'
          });
          if (pageToken) params.set('pageToken', pageToken);

          const res = await fetchDriveWithRetry(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, token);
          if (!res.ok) {
            if ((res.status === 403 || res.status === 404) && myFolderIdx > 1) {
              console.warn(`Skipping inaccessible Drive subfolder "${current.path}" (${res.status})`);
              break;
            }
            throw new Error(`Google Drive scan failed (${res.status})`);
          }
          const data = await res.json();
          const files = data.files || [];

          for (const f of files) {
            if (f.mimeType === 'application/vnd.google-apps.folder') {
              if (!visitedFolders.has(f.id)) {
                visitedFolders.add(f.id);
                queue.push({ id: f.id, path: `${current.path}/${f.name}` });
                wakeWaiters();
              }
            } else if (f.mimeType === 'application/vnd.google-apps.shortcut' && f.shortcutDetails && f.shortcutDetails.targetId) {
              const targetId = f.shortcutDetails.targetId;
              const targetMime = f.shortcutDetails.targetMimeType || '';
              if (targetMime === 'application/vnd.google-apps.folder') {
                if (!visitedFolders.has(targetId)) {
                  visitedFolders.add(targetId);
                  queue.push({ id: targetId, path: `${current.path}/${f.name}` });
                  wakeWaiters();
                }
              } else if (isImageFile(f.name, targetMime) && !seenFileIds.has(targetId)) {
                seenFileIds.add(targetId);
                const sizeBytes = Number(f.size) || 0;
                const modMs = f.modifiedTime ? new Date(f.modifiedTime).getTime() : Date.now();
                const relPath = `${current.path}/${f.name}`;
                const rec = {
                  isCloudFile: true,
                  provider: 'gdrive',
                  source: 'gdrive',
                  cloudId: targetId,
                  id: targetId,
                  name: f.name,
                  description: f.description || '',
                  size: sizeBytes,
                  type: targetMime || 'image/jpeg',
                  lastModified: modMs,
                  thumbnailLink: f.thumbnailLink || '',
                  path: current.path,
                  webkitRelativePath: relPath
                };
                rec.fetchFile = () => downloadGoogleDriveFile(token, rec);
                results.push(rec);
              }
            } else if (isImageFile(f.name, f.mimeType) && !seenFileIds.has(f.id)) {
              seenFileIds.add(f.id);
              const sizeBytes = Number(f.size) || 0;
              const modMs = f.modifiedTime ? new Date(f.modifiedTime).getTime() : Date.now();
              const relPath = `${current.path}/${f.name}`;
              const rec = {
                isCloudFile: true,
                provider: 'gdrive',
                source: 'gdrive',
                cloudId: f.id,
                id: f.id,
                name: f.name,
                description: f.description || '',
                size: sizeBytes,
                type: f.mimeType || 'image/jpeg',
                lastModified: modMs,
                thumbnailLink: f.thumbnailLink || '',
                md5Checksum: f.md5Checksum || '',
                path: current.path,
                webkitRelativePath: relPath
              };
              rec.fetchFile = () => downloadGoogleDriveFile(token, rec);
              results.push(rec);
            }
          }

          pageToken = data.nextPageToken || '';
          if (onProgress) {
            onProgress({
              foldersScanned,
              photosFound: results.length,
              currentFolder: current.path
            });
          }
        } while (pageToken);
      } finally {
        activeWorkers--;
        if (queue.length === 0 && activeWorkers === 0) wakeWaiters();
      }
    }
  };

  await Promise.all(Array.from({ length: 8 }, () => worker()));
  return results;
}

export async function launchGooglePhotosPicker(clientId, onStatus = null, options = {}) {
  const gpScope = 'https://www.googleapis.com/auth/photospicker.mediaitems.readonly';
  if (onStatus) onStatus('Signing in to Google Photos...');
  let token = await requestGoogleToken(clientId, gpScope);

  if (onStatus) onStatus('Creating Google Photos picker session...');
  let sessRes = await fetch('https://photospicker.googleapis.com/v1/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: '{}'
  });
  if (sessRes.status === 401) {
    clearCachedGoogleToken(gpScope);
    token = await requestGoogleToken(clientId, gpScope, { forcePrompt: true });
    sessRes = await fetch('https://photospicker.googleapis.com/v1/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: '{}'
    });
  }
  if (!sessRes.ok) {
    const errText = await sessRes.text().catch(() => '');
    let errMsg = errText || sessRes.statusText;
    try {
      const parsed = JSON.parse(errText);
      if (parsed && parsed.error && parsed.error.message) errMsg = parsed.error.message;
    } catch {}
    if (sessRes.status === 403 && /SERVICE_DISABLED|Photos Picker API|has not been used/i.test(errMsg)) {
      throw new Error('Google Photos Picker API is not enabled on this Google Cloud OAuth project yet. Enable "Google Photos Picker API" in Google Cloud Console (or import a Google Photos / Takeout .zip file below).');
    }
    throw new Error(`Google Photos Picker failed (${sessRes.status}): ${errMsg}`);
  }
  const session = await sessRes.json();
  const pickerUrl = `${session.pickerUri}/autoclose`;
  const pickerTab = window.open(pickerUrl, '_blank');
  if (!pickerTab) {
    if (typeof options.onPickerUrl === 'function') {
      options.onPickerUrl(pickerUrl, { blocked: true });
    } else {
      throw new Error('Popup was blocked. Please allow popups for this site and try again.');
    }
  } else if (typeof options.onPickerUrl === 'function') {
    options.onPickerUrl(pickerUrl, { blocked: false });
  }

  if (onStatus) {
    onStatus(pickerTab
      ? 'Waiting for you to select photos and click "Done" in the Google Photos tab...'
      : 'Click "Open Google Photos Selection Window" above to select your photos, then click "Done"...');
  }

  const parsePollSec = (str) => {
    const sec = parseFloat(String(str || '').replace(/s$/i, ''));
    return Number.isFinite(sec) ? Math.min(5000, Math.max(2000, Math.round(sec * 1000))) : 2500;
  };
  let pollIntervalMs = parsePollSec(session.pollingConfig?.pollInterval);
  const expMs = session.expireTime ? new Date(session.expireTime).getTime() : 0;
  const deadlineMs = (expMs && expMs > Date.now())
    ? Math.min(Date.now() + 15 * 60 * 1000, expMs)
    : Date.now() + 15 * 60 * 1000;

  // Poll session until mediaItemsSet is true or session expires (never trust pickerTab.closed due to COOP)
  let ready = false;
  while (Date.now() < deadlineMs) {
    if (typeof options.shouldStop === 'function' && options.shouldStop()) {
      throw new Error('Google Photos import cancelled.');
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs));
    if (typeof options.shouldStop === 'function' && options.shouldStop()) {
      throw new Error('Google Photos import cancelled.');
    }
    const checkRes = await fetch(`https://photospicker.googleapis.com/v1/sessions/${encodeURIComponent(session.id)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (checkRes.status === 404 || checkRes.status === 410) {
      break;
    }
    if (checkRes.ok) {
      const state = await checkRes.json();
      if (state.pollingConfig?.pollInterval) {
        pollIntervalMs = parsePollSec(state.pollingConfig.pollInterval);
      }
      if (state.mediaItemsSet) {
        ready = true;
        break;
      }
    }
  }

  try { if (pickerTab && !pickerTab.closed) pickerTab.close(); } catch {}
  if (!ready) {
    throw new Error('Google Photos session timed out before "Done" was clicked.');
  }

  if (onStatus) onStatus('Fetching selected Google Photos list...');
  const items = [];
  let totalPickedCount = 0;
  let pageToken = '';
  do {
    const params = new URLSearchParams({ sessionId: session.id, pageSize: '100' });
    if (pageToken) params.set('pageToken', pageToken);
    const listRes = await fetch(`https://photospicker.googleapis.com/v1/mediaItems?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!listRes.ok) throw new Error(`Failed to list picked Google Photos (${listRes.status})`);
    const listData = await listRes.json();
    for (const mi of (listData.mediaItems || [])) {
      totalPickedCount++;
      if (mi.type !== 'PHOTO' && !String(mi.mediaFile?.mimeType || '').startsWith('image/')) continue;
      const baseUrl = mi.mediaFile?.baseUrl;
      const name = mi.mediaFile?.filename || `google_photo_${mi.id}.jpg`;
      const mimeType = mi.mediaFile?.mimeType || 'image/jpeg';
      const modMs = mi.createTime ? new Date(mi.createTime).getTime() : Date.now();
      if (!baseUrl) continue;
      items.push({
        isCloudFile: true,
        provider: 'gphotos',
        cloudId: mi.id,
        name,
        size: 0,
        type: mimeType,
        lastModified: modMs,
        webkitRelativePath: `Google_Photos/${name}`,
        fetchFile: async () => {
          const fetchVariant = async (suffix) => {
            return await fetch(`${baseUrl}${suffix}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
          };
          let dl;
          try {
            dl = await fetchVariant('=d');
            if (!dl.ok) dl = await fetchVariant('=w2048-h2048');
          } catch {
            try {
              dl = await fetchVariant('=w2048-h2048');
            } catch {
              throw new Error('Google Photos blocked direct browser download (CORS). Please use Google Takeout (.zip) below to import these photos.');
            }
          }
          if (!dl.ok) throw new Error(`Failed to download ${name} (${dl.status})`);
          const blob = await dl.blob();
          return new File([blob], name, {
            type: blob.type || mimeType,
            lastModified: modMs
          });
        }
      });
    }
    pageToken = listData.nextPageToken || '';
  } while (pageToken);

  if (totalPickedCount > 0 && items.length === 0) {
    throw new Error(`Only videos were selected (${totalPickedCount} video${totalPickedCount === 1 ? '' : 's'} skipped). Please select photos to import.`);
  }
  if (items.length === 0) {
    throw new Error('No photos were selected in Google Photos.');
  }

  return items;
}

/* ============================================================================
   2. MICROSOFT ONEDRIVE
   ============================================================================ */

const ONEDRIVE_TOKEN_CACHE_KEY = 'fhp_onedrive_token_cache_v1';

export function getCachedOneDriveToken(requireWrite = false) {
  try {
    const raw = localStorage.getItem(ONEDRIVE_TOKEN_CACHE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.accessToken || !parsed.expiresAt) return '';
    if (Number(parsed.expiresAt) - Date.now() <= 120_000) return '';
    if (requireWrite && !parsed.write) return '';
    return parsed.accessToken;
  } catch {
    return '';
  }
}

export function clearCachedOneDriveToken() {
  try {
    localStorage.removeItem(ONEDRIVE_TOKEN_CACHE_KEY);
  } catch {}
}

export async function requestOneDriveToken(clientId, options = {}) {
  const cleanId = String(clientId || '').trim() || DEFAULT_MICROSOFT_CLIENT_ID;
  if (!cleanId) {
    throw new Error('One-time Microsoft App Client ID needed for direct cloud sign-in (or use "Pick Personal OneDrive Folder on This PC" above with zero setup).');
  }

  const scope = (options && options.scope) || 'Files.Read User.Read';
  const needWrite = scope.includes('ReadWrite');
  if (!options?.forcePrompt) {
    const cached = getCachedOneDriveToken(needWrite);
    if (cached) return cached;
  }

  const OD_AUTH_STORAGE_KEY = 'fhp_onedrive_auth_result_v1';
  try {
    localStorage.removeItem(OD_AUTH_STORAGE_KEY);
  } catch {}

  const tenant = (options && options.tenant) === 'common' ? 'common' : 'consumers';
  const redirectUri = `${window.location.origin}${window.location.pathname}`;
  const state = `od_${Math.random().toString(36).slice(2)}_${Date.now()}`;
  const authUrl = new URL(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize`);
  authUrl.searchParams.set('client_id', cleanId);
  authUrl.searchParams.set('response_type', 'token');
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  const popup = window.open(authUrl.toString(), 'fhp_onedrive_auth', 'width=600,height=700');
  if (!popup) throw new Error('Popup was blocked. Please allow popups for this site.');

  return new Promise((resolve, reject) => {
    let settled = false;
    let closedTicks = 0;
    const startedAt = Date.now();

    const handlePayload = (payload) => {
      if (settled || !payload || payload.type !== 'fhp_onedrive_token' || payload.state !== state) return false;
      cleanup();
      try {
        localStorage.removeItem(OD_AUTH_STORAGE_KEY);
      } catch {}
      if (payload.error) {
        reject(new Error(payload.errorDescription || payload.error));
      } else if (payload.accessToken) {
        const expSec = Math.max(180, Number(payload.expiresIn) || 3500);
        try {
          localStorage.setItem(ONEDRIVE_TOKEN_CACHE_KEY, JSON.stringify({
            accessToken: payload.accessToken,
            expiresAt: Date.now() + expSec * 1000,
            write: needWrite,
            tenant
          }));
        } catch {}
        resolve(payload.accessToken);
      } else {
        reject(new Error('No OneDrive access token received.'));
      }
      return true;
    };

    const readStoredAuthResult = () => {
      try {
        const raw = localStorage.getItem(OD_AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return handlePayload(parsed);
        }
      } catch {}
      return false;
    };

    const timer = setInterval(() => {
      if (settled) return;
      if (readStoredAuthResult()) return;
      if (Date.now() - startedAt > 180_000) {
        cleanup();
        reject(new Error('Microsoft sign-in timed out. Please try again.'));
        return;
      }
      if (popup.closed) {
        closedTicks++;
        if (closedTicks >= 3) {
          cleanup();
          reject(new Error('Microsoft sign-in window was closed.'));
        }
      } else {
        closedTicks = 0;
      }
    }, 500);

    const onMsg = (ev) => {
      if (ev.origin !== window.location.origin) return;
      handlePayload(ev.data);
    };

    const onStorage = (ev) => {
      if (ev.key === OD_AUTH_STORAGE_KEY && ev.newValue) {
        try {
          handlePayload(JSON.parse(ev.newValue));
        } catch {}
      }
    };

    function cleanup() {
      settled = true;
      clearInterval(timer);
      window.removeEventListener('message', onMsg);
      window.removeEventListener('storage', onStorage);
    }

    window.addEventListener('message', onMsg);
    window.addEventListener('storage', onStorage);
  });
}

export async function listOneDriveFolders(token, itemId = 'root') {
  const endpoint = itemId === 'root'
    ? 'https://graph.microsoft.com/v1.0/me/drive/root/children?$select=id,name,folder&$top=200'
    : `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(itemId)}/children?$select=id,name,folder&$top=200`;

  const res = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OneDrive folder list failed (${res.status}): ${errText || res.statusText}`);
  }
  const data = await res.json();
  return (data.value || []).filter((item) => Boolean(item.folder));
}

async function fetchGraphWithRetry(url, token, attempt = 0) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (res.status === 401) {
    clearCachedOneDriveToken();
    const err = new Error('OneDrive session expired — please reconnect Personal OneDrive.');
    err.status = 401;
    throw err;
  }
  if ((res.status === 429 || res.status >= 500) && attempt < 3) {
    const retryAfterSec = Number(res.headers.get('Retry-After')) || 0;
    const waitMs = retryAfterSec > 0
      ? Math.min(8000, retryAfterSec * 1000)
      : Math.min(8000, 700 * Math.pow(2, attempt) + Math.floor(Math.random() * 300));
    await new Promise((r) => setTimeout(r, waitMs));
    return fetchGraphWithRetry(url, token, attempt + 1);
  }
  return res;
}

export async function scanOneDriveFolder(token, itemId = 'root', folderName = 'OneDrive', onProgress = null) {
  const results = [];
  const queue = [{ id: itemId, path: folderName }];
  let foldersScanned = 0;
  let activeWorkers = 0;
  const waiters = [];
  const wakeWaiters = () => {
    while (waiters.length > 0) {
      const w = waiters.shift();
      if (w) w();
    }
  };

  const worker = async () => {
    while (true) {
      const current = queue.shift();
      if (!current) {
        if (activeWorkers === 0) {
          wakeWaiters();
          return;
        }
        await new Promise((resolve) => waiters.push(resolve));
        continue;
      }
      activeWorkers++;
      try {
        foldersScanned++;
        let nextLink = current.id === 'root'
          ? 'https://graph.microsoft.com/v1.0/me/drive/root/children?$select=id,name,size,file,folder,lastModifiedDateTime,@microsoft.graph.downloadUrl&$top=200'
          : `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(current.id)}/children?$select=id,name,size,file,folder,lastModifiedDateTime,@microsoft.graph.downloadUrl&$top=200`;

        while (nextLink) {
          const res = await fetchGraphWithRetry(nextLink, token);
          if (!res.ok) throw new Error(`OneDrive scan failed (${res.status})`);
          const data = await res.json();

          for (const item of (data.value || [])) {
            if (item.folder) {
              queue.push({ id: item.id, path: `${current.path}/${item.name}` });
              wakeWaiters();
            } else if (item.file && isImageFile(item.name, item.file.mimeType)) {
              const modMs = item.lastModifiedDateTime ? new Date(item.lastModifiedDateTime).getTime() : Date.now();
              const relPath = `${current.path}/${item.name}`;
              const hashes = item.file.hashes || {};
              results.push({
                isCloudFile: true,
                provider: 'onedrive',
                source: 'onedrive',
                cloudId: item.id,
                id: item.id,
                name: item.name,
                size: Number(item.size) || 0,
                type: item.file.mimeType || 'image/jpeg',
                lastModified: modMs,
                path: current.path,
                webkitRelativePath: relPath,
                sha1Hash: hashes.sha1Hash || '',
                quickXorHash: hashes.quickXorHash || '',
                fetchFile: async () => {
                  // Fetch fresh download URL from Graph item endpoint (downloadUrls expire after ~1 hour)
                  const metaRes = await fetch(
                    `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(item.id)}?$select=@microsoft.graph.downloadUrl`,
                    { headers: { Authorization: `Bearer ${token}` } }
                  );
                  let dlUrl = item['@microsoft.graph.downloadUrl'];
                  if (metaRes.ok) {
                    const meta = await metaRes.json();
                    if (meta['@microsoft.graph.downloadUrl']) dlUrl = meta['@microsoft.graph.downloadUrl'];
                  }
                  if (!dlUrl) throw new Error(`No download URL for ${item.name}`);
                  const dl = await fetch(dlUrl);
                  if (!dl.ok) throw new Error(`Failed to download ${item.name} (${dl.status})`);
                  const blob = await dl.blob();
                  return new File([blob], item.name, {
                    type: blob.type || item.file.mimeType || 'image/jpeg',
                    lastModified: modMs
                  });
                }
              });
            }
          }

          nextLink = data['@odata.nextLink'] || '';
          if (onProgress) {
            onProgress({
              foldersScanned,
              photosFound: results.length,
              currentFolder: current.path
            });
          }
        }
      } finally {
        activeWorkers--;
        if (queue.length === 0 && activeWorkers === 0) wakeWaiters();
      }
    }
  };

  await Promise.all(Array.from({ length: 8 }, () => worker()));
  return results;
}

async function fetchOneDriveWithRetry(url, options = {}, timeoutMs = 45000, signal = null, retries = 3) {
  let attempt = 0;
  while (true) {
    if (signal?.aborted) throw makeCloudAbortError();
    let res;
    try {
      res = await fetchCloudWithTimeout(url, options, timeoutMs, signal);
    } catch (netErr) {
      if (signal?.aborted || attempt >= retries) throw netErr;
      const waitMs = Math.min(10000, 700 * Math.pow(2, attempt)) + Math.floor(Math.random() * 350);
      await sleepCloudAbortable(waitMs, signal);
      attempt++;
      continue;
    }
    if (res.status === 401) {
      clearCachedOneDriveToken();
      const err = new Error('OneDrive session expired — please reconnect Personal OneDrive.');
      err.status = 401;
      throw err;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      const waitMs = parseCloudRetryAfterMs(res, attempt, 700);
      await sleepCloudAbortable(waitMs, signal);
      attempt++;
      continue;
    }
    return res;
  }
}

export async function deleteOneDriveFile(token, itemId, signal = null) {
  const cleanId = String(itemId || '').trim();
  if (!cleanId) throw new Error('Missing OneDrive file ID.');
  const res = await fetchOneDriveWithRetry(
    `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(cleanId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    },
    45000,
    signal
  );
  if (res.status === 204 || res.ok) {
    return { mode: 'trashed' };
  }
  const errText = await res.text().catch(() => '');
  const err = new Error(`Could not delete OneDrive file (${res.status}): ${errText || res.statusText}`);
  err.status = res.status;
  throw err;
}

function sanitizeOneDriveSegment(seg) {
  return String(seg || '').trim().replace(/[:*?"<>|\\]/g, '_');
}

function encodeOneDriveGraphPath(relPath) {
  return String(relPath || '')
    .split('/')
    .map((s) => sanitizeOneDriveSegment(s))
    .filter(Boolean)
    .map((s) => encodeURIComponent(s))
    .join('/');
}

export async function listOneDriveFolderFilesMap(token, folderRelPath, signal = null) {
  const byNameLower = new Map();
  if (!token) return byNameLower;

  const encodedPath = encodeOneDriveGraphPath(folderRelPath);
  let nextLink = encodedPath
    ? `https://graph.microsoft.com/v1.0/me/drive/root:/${encodedPath}:/children?$select=id,name,size,file,folder&$top=999`
    : 'https://graph.microsoft.com/v1.0/me/drive/root/children?$select=id,name,size,file,folder&$top=999';

  while (nextLink) {
    if (signal?.aborted) throw makeCloudAbortError();
    const res = await fetchOneDriveWithRetry(
      nextLink,
      { headers: { Authorization: `Bearer ${token}` } },
      45000,
      signal
    );
    if (res.status === 404) {
      return byNameLower;
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`Could not list OneDrive folder (${res.status}): ${errText || res.statusText}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    for (const item of (data.value || [])) {
      if (!item || item.folder || !item.name) continue;
      const key = item.name.trim().toLowerCase();
      const entry = {
        id: item.id,
        name: item.name,
        size: Number(item.size) || 0,
        sha1Hash: (item.file?.hashes?.sha1Hash || '').toLowerCase(),
        quickXorHash: item.file?.hashes?.quickXorHash || ''
      };
      const existing = byNameLower.get(key);
      if (existing) {
        if (!Array.isArray(existing.siblings)) existing.siblings = [existing];
        existing.siblings.push(entry);
      } else {
        entry.siblings = [entry];
        byNameLower.set(key, entry);
      }
    }
    nextLink = data['@odata.nextLink'] || '';
  }

  return byNameLower;
}

export async function uploadFileToOneDrive(token, rootFolderName, relPath, file, signal = null) {
  const segments = [
    ...(rootFolderName ? String(rootFolderName).split('/') : []),
    ...String(relPath || file?.name || 'photo.jpg').split('/')
  ]
    .map((s) => sanitizeOneDriveSegment(s))
    .filter(Boolean);
  const fileName = segments[segments.length - 1] || 'photo.jpg';
  const encodedFull = segments.map((s) => encodeURIComponent(s)).join('/');

  let uploadBlob = file instanceof Blob ? file : null;
  if (!uploadBlob) {
    try {
      const buf = await file.arrayBuffer();
      uploadBlob = new Blob([buf], { type: file?.type || 'application/octet-stream' });
    } catch (readErr) {
      throw new Error(`Unreadable file ${fileName}: ${readErr?.message || 'cannot read bytes'}`);
    }
  }

  const totalSize = Number(uploadBlob.size) || 0;

  // Small-file fast path (<= 3.8 MB)
  if (totalSize <= 3800000) {
    const res = await fetchOneDriveWithRetry(
      `https://graph.microsoft.com/v1.0/me/drive/root:/${encodedFull}:/content`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': uploadBlob.type || 'application/octet-stream'
        },
        body: uploadBlob
      },
      120000,
      signal
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`OneDrive upload failed for ${fileName} (${res.status}): ${errText || res.statusText}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  }

  // Large-file chunked upload session (> 3.8 MB)
  const sessRes = await fetchOneDriveWithRetry(
    `https://graph.microsoft.com/v1.0/me/drive/root:/${encodedFull}:/createUploadSession`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        item: {
          '@microsoft.graph.conflictBehavior': 'replace',
          name: fileName
        }
      })
    },
    45000,
    signal
  );
  if (!sessRes.ok) {
    const errText = await sessRes.text().catch(() => '');
    const err = new Error(`Could not create OneDrive upload session for ${fileName} (${sessRes.status}): ${errText || sessRes.statusText}`);
    err.status = sessRes.status;
    throw err;
  }
  const sessData = await sessRes.json();
  const uploadUrl = sessData && sessData.uploadUrl;
  if (!uploadUrl) {
    throw new Error(`OneDrive upload session did not return an uploadUrl for ${fileName}.`);
  }

  const CHUNK_SIZE = 10 * 320 * 1024; // 3,276,800 bytes (exact multiple of 320 KiB)
  let offset = 0;

  while (offset < totalSize) {
    if (signal?.aborted) {
      fetch(uploadUrl, { method: 'DELETE' }).catch(() => {});
      throw makeCloudAbortError();
    }
    const end = Math.min(offset + CHUNK_SIZE, totalSize) - 1;
    const chunkBlob = uploadBlob.slice(offset, end + 1);

    let chunkRes = null;
    let attempt = 0;
    while (true) {
      if (signal?.aborted) {
        fetch(uploadUrl, { method: 'DELETE' }).catch(() => {});
        throw makeCloudAbortError();
      }
      try {
        // Do NOT send Authorization header to pre-authenticated uploadUrl
        chunkRes = await fetchCloudWithTimeout(
          uploadUrl,
          {
            method: 'PUT',
            headers: {
              'Content-Range': `bytes ${offset}-${end}/${totalSize}`
            },
            body: chunkBlob
          },
          180000,
          signal
        );
      } catch (netErr) {
        if (signal?.aborted || attempt >= 3) {
          fetch(uploadUrl, { method: 'DELETE' }).catch(() => {});
          throw netErr;
        }
        await sleepCloudAbortable(Math.min(10000, 700 * Math.pow(2, attempt)) + Math.floor(Math.random() * 350), signal);
        attempt++;
        continue;
      }

      if ((chunkRes.status === 429 || chunkRes.status >= 500) && attempt < 3) {
        await sleepCloudAbortable(parseCloudRetryAfterMs(chunkRes, attempt, 700), signal);
        attempt++;
        continue;
      }
      break;
    }

    if (chunkRes.status === 200 || chunkRes.status === 201) {
      return await chunkRes.json();
    }
    if (chunkRes.status === 202) {
      offset = end + 1;
      continue;
    }
    const errText = await chunkRes.text().catch(() => '');
    fetch(uploadUrl, { method: 'DELETE' }).catch(() => {});
    const err = new Error(`OneDrive chunk upload failed for ${fileName} (${chunkRes.status}): ${errText || chunkRes.statusText}`);
    err.status = chunkRes.status;
    throw err;
  }

  throw new Error(`OneDrive chunked upload ended unexpectedly for ${fileName}.`);
}

export async function fetchOneDriveThumbnailLinks(token, itemIds, options = {}) {
  const cleanIds = Array.from(new Set((itemIds || []).map((id) => String(id || '').trim()).filter(Boolean)));
  const resultMap = new Map();
  if (!token || cleanIds.length === 0) return resultMap;

  const onEach = typeof options.onEach === 'function' ? options.onEach : null;
  const concurrency = Math.max(1, Math.min(8, Number(options.concurrency) || 6));
  let cursor = 0;

  const fetchOne = async (id) => {
    const url = `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(id)}/thumbnails?select=medium,small,large`;
    let res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.status === 429 || res.status >= 500) {
      const retryHeader = Number(res.headers.get('Retry-After'));
      const waitMs = Number.isFinite(retryHeader) && retryHeader > 0
        ? Math.min(2000, retryHeader * 1000)
        : 500;
      await new Promise((r) => setTimeout(r, waitMs));
      res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    if (res.status === 401) {
      clearCachedOneDriveToken();
      throw new Error('OneDrive session expired — please reconnect OneDrive.');
    }
    if (!res.ok) return '';
    const data = await res.json();
    const first = Array.isArray(data && data.value) && data.value[0];
    return (first && ((first.medium && first.medium.url) || (first.large && first.large.url) || (first.small && first.small.url))) || '';
  };

  const workers = Array.from({ length: Math.min(concurrency, cleanIds.length) }, async () => {
    while (cursor < cleanIds.length) {
      const idx = cursor++;
      const id = cleanIds[idx];
      try {
        const link = await fetchOne(id);
        if (link) {
          resultMap.set(id, link);
          if (onEach) onEach(id, link);
        }
      } catch (err) {
        if (String((err && err.message) || '').includes('session expired')) {
          throw err;
        }
      }
    }
  });

  await Promise.all(workers);
  return resultMap;
}

export async function downloadOneDriveFile(token, fileRec, signal = null) {
  const itemId = String(fileRec?.cloudId || fileRec?.id || '').trim();
  if (!itemId) throw new Error('Missing OneDrive file ID.');

  const metaUrl = `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(itemId)}?$select=@microsoft.graph.downloadUrl`;
  const metaRes = await fetchOneDriveWithRetry(
    metaUrl,
    { headers: { Authorization: `Bearer ${token}` } },
    45000,
    signal
  );
  if (!metaRes.ok) {
    const err = new Error(`OneDrive download metadata failed (${metaRes.status}) for ${fileRec?.name || itemId}`);
    err.status = metaRes.status;
    throw err;
  }
  const meta = await metaRes.json();
  const dlUrl = meta && meta['@microsoft.graph.downloadUrl'];
  if (!dlUrl) {
    throw new Error(`No OneDrive download URL available for ${fileRec?.name || itemId}`);
  }

  let attempt = 0;
  let blob = null;
  while (true) {
    if (signal?.aborted) throw makeCloudAbortError();
    try {
      const dlRes = await fetchOneDriveWithRetry(dlUrl, {}, 90000, signal, 2);
      if (!dlRes.ok) {
        const err = new Error(`Failed to download ${fileRec?.name || itemId} from OneDrive (${dlRes.status})`);
        err.status = dlRes.status;
        throw err;
      }
      blob = await dlRes.blob();
      break;
    } catch (dlErr) {
      if (signal?.aborted || dlErr?.status === 401 || attempt >= 2) throw dlErr;
      const waitMs = Math.min(8000, 700 * Math.pow(2, attempt)) + Math.floor(Math.random() * 350);
      await sleepCloudAbortable(waitMs, signal);
      attempt++;
    }
  }
  const modMs = Number(fileRec?.lastModified) || Date.now();
  const file = new File([blob], fileRec?.name || 'onedrive_photo.jpg', {
    type: blob.type || fileRec?.type || 'image/jpeg',
    lastModified: modMs
  });
  if (fileRec?.webkitRelativePath) {
    try {
      Object.defineProperty(file, 'webkitRelativePath', {
        value: fileRec.webkitRelativePath,
        configurable: true
      });
    } catch {
      // ignore if non-configurable
    }
  }
  return file;
}

export async function launchOneDrivePickerSdk(clientId) {
  const effectiveClientId = String(clientId || '').trim() || DEFAULT_MICROSOFT_CLIENT_ID;
  if (!effectiveClientId) {
    throw new Error('One-time Microsoft App Client ID needed for direct cloud sign-in (or use "Pick Personal OneDrive Folder on This PC" above with zero setup).');
  }
  await loadScriptOnce('https://js.live.net/v7.2/OneDrive.js');
  if (!window.OneDrive) throw new Error('OneDrive Picker SDK could not be loaded.');

  return new Promise((resolve, reject) => {
    window.OneDrive.open({
      clientId: effectiveClientId,
      action: 'download',
      multiSelect: true,
      openInNewWindow: true,
      advanced: {
        filter: '.jpg,.jpeg,.png,.webp,.bmp,.gif',
        redirectUri: `${window.location.origin}${window.location.pathname}`
      },
      success: (response) => {
        const values = response?.values || [];
        const items = values
          .filter((item) => Boolean(item['@microsoft.graph.downloadUrl']))
          .map((item) => {
            const dlUrl = item['@microsoft.graph.downloadUrl'];
            const name = item.name || 'onedrive_photo.jpg';
            const modMs = item.fileSystemInfo?.lastModifiedDateTime
              ? new Date(item.fileSystemInfo.lastModifiedDateTime).getTime()
              : Date.now();
            return {
              isCloudFile: true,
              provider: 'onedrive',
              source: 'onedrive',
              cloudId: item.id || name,
              id: item.id || name,
              name,
              size: Number(item.size) || 0,
              type: 'image/jpeg',
              lastModified: modMs,
              path: 'OneDrive',
              webkitRelativePath: `OneDrive/${name}`,
              fetchFile: async () => {
                const dl = await fetch(dlUrl);
                if (!dl.ok) throw new Error(`Failed to download ${name}`);
                const blob = await dl.blob();
                return new File([blob], name, { type: blob.type || 'image/jpeg', lastModified: modMs });
              }
            };
          });
        resolve(items);
      },
      cancel: () => resolve([]),
      error: (err) => reject(new Error(err?.message || 'OneDrive Picker error'))
    });
  });
}

/* ============================================================================
   3. ZIP UNPACKER (Apple iCloud Photos.zip, Google Takeout, OneDrive ZIP)
   ============================================================================ */

export async function extractImagesFromZip(zipFile, sourceLabel = 'Cloud_Archive', onProgress = null) {
  const zip = await JSZip.loadAsync(zipFile);
  const entries = [];
  zip.forEach((relativePath, entry) => {
    if (entry.dir) return;
    if (relativePath.includes('__MACOSX') || relativePath.split('/').pop().startsWith('._')) return;
    if (isImageFile(relativePath, '')) {
      entries.push({ relativePath, entry });
    }
  });

  const files = [];
  for (let i = 0; i < entries.length; i++) {
    const { relativePath, entry } = entries[i];
    const blob = await entry.async('blob');
    const name = relativePath.split('/').pop() || `photo_${i + 1}.jpg`;
    const ext = (name.split('.').pop() || 'jpg').toLowerCase();
    const mime = ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : 'image/jpeg');
    const file = new File([blob], name, {
      type: mime,
      lastModified: entry.date ? entry.date.getTime() : Date.now()
    });
    // Preserve subfolder path for the batch loader
    Object.defineProperty(file, 'webkitRelativePath', {
      value: `${sourceLabel}/${relativePath}`,
      configurable: true
    });
    files.push(file);
    if (onProgress && (i % 10 === 0 || i === entries.length - 1)) {
      onProgress({ extracted: i + 1, total: entries.length });
    }
  }
  return files;
}
