(() => {
  'use strict';
  const repository = 'https://github.com/storinoz/KoalaNotes-Releases';
  const manifestUrl = 'update.json';
  const versionPattern = /^[0-9]+\.[0-9]+\.[0-9]+$/;
  const version = document.getElementById('active-version');
  const status = document.getElementById('download-status');
  const retry = document.getElementById('retry');
  const download = document.getElementById('android-download');
  const label = document.getElementById('download-label');
  const androidInfo = document.getElementById('android-info');
  let loading = false;

  function validate(item) {
    if (!item || item.applicationId !== 'br.com.koalanotes'
      || typeof item.versionName !== 'string' || !versionPattern.test(item.versionName)
      || !Number.isSafeInteger(item.versionCode) || item.versionCode <= 0
      || !Number.isSafeInteger(item.minSdk) || item.minSdk < 26
      || !Number.isSafeInteger(item.size) || item.size <= 0
      || typeof item.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(item.sha256)) {
      throw new Error('Catálogo inválido.');
    }
    const expected = repository + '/releases/download/v' + item.versionName
      + '/KoalaNotes-' + item.versionName + '.apk';
    if (item.apkUrl !== expected) throw new Error('Download inválido.');
    return item;
  }

  function size(bytes) {
    return (bytes / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB';
  }

  function androidVersion(api) {
    const versions = { 26: '8.0', 27: '8.1', 28: '9', 29: '10', 30: '11', 31: '12', 32: '12L',
      33: '13', 34: '14', 35: '15', 36: '16' };
    return versions[api] ? 'Android ' + versions[api] + ' ou superior' : 'Android API ' + api + ' ou superior';
  }

  async function load() {
    if (loading) return;
    loading = true;
    retry.hidden = true;
    version.textContent = 'Consultando versão…';
    status.textContent = 'Consultando o download da versão atual…';
    download.setAttribute('aria-disabled', 'true');
    download.setAttribute('tabindex', '-1');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(manifestUrl, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error('Catálogo indisponível.');
      const text = await response.text();
      if (text.length > 65536) throw new Error('Catálogo inválido.');
      const item = validate(JSON.parse(text));
      download.href = item.apkUrl;
      label.textContent = 'Baixar KoalaNotes';
      androidInfo.textContent = androidVersion(item.minSdk) + ' · APK · ' + size(item.size);
      version.textContent = 'Versão ' + item.versionName;
      status.textContent = 'Download pelo GitHub. Suas notas ficam salvas no celular.';
    } catch {
      download.href = repository + '/releases/latest';
      label.textContent = 'Ver downloads';
      androidInfo.textContent = 'Abra a versão atual no GitHub';
      version.textContent = 'Versão nas releases';
      status.textContent = 'Não foi possível consultar a versão. Tente novamente ou abra os downloads no GitHub.';
      retry.hidden = false;
    } finally {
      download.removeAttribute('aria-disabled');
      download.removeAttribute('tabindex');
      clearTimeout(timeout);
      loading = false;
    }
  }

  download.addEventListener('click', event => {
    if (download.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });
  retry.addEventListener('click', load);
  load();
})();
