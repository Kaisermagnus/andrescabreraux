/** Sitios oficiales de una cita. gob.mx va exacto: con subdominios entraría cualquier estado o municipio. */
const CON_SUBDOMINIOS = ['dof.gob.mx', 'sidof.segob.gob.mx', 'banxico.org.mx', 'cnbv.gob.mx', 'condusef.gob.mx', 'diputados.gob.mx', 'sat.gob.mx'];
const EXACTOS = ['gob.mx', 'www.gob.mx'];
export const esOficial = (url) => {
  const { protocol, hostname, username, password, port } = new URL(url);
  return protocol === 'https:' && !username && !password && !port && (EXACTOS.includes(hostname) || CON_SUBDOMINIOS.some((d) => hostname === d || hostname.endsWith(`.${d}`)));
};
