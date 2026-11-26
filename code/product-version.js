// The package's existing product version is the only version source.
export async function productVersion() {
  const response = await fetch(new URL('../package.json',import.meta.url));
  if (!response.ok) throw new Error('Version indisponible');
  const {version} = await response.json();
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(version)) throw new Error('Version indisponible');
  return version;
}
export async function productVersionLabel(){return 'Alpha de développement — '+await productVersion();}
