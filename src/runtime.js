// O HTML portátil injeta o catálogo. No site, o navegador busca apenas os arquivos em uso.
export function asset(path) {
  return globalThis.VHAL_ASSETS?.[path] ?? path;
}
