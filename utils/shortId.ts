/**
 * Identifiant court affiché à l'utilisatrice, au format des identifiants
 * Airtable de SaxalWér (« SW-P-7K3Q ») : « SW-U-CA4A5FCF », tiré des
 * 8 premiers caractères de son identifiant technique (UUID de la session
 * anonyme). Côté équipe, on retrouve le compte avec
 * `select id from auth.users where id::text like 'ca4a5fcf%'`.
 */
export function shortUserId(uuid: string): string {
  const head = uuid.replace(/-/g, '').slice(0, 8).toUpperCase();
  return `SW-U-${head}`;
}
