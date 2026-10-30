'use server';

// Keep the existing form contracts during the Firebase migration. No writes or
// access grants are possible until Auth, server authorization and data rules exist.
function unavailable(): never {
  throw new Error('O portal está em preparação. Acompanhe seu projeto pelo WhatsApp por enquanto.');
}
export async function login() { unavailable(); }
export async function logout() { unavailable(); }
export async function saveClient() { unavailable(); }
export async function inviteClient() { unavailable(); }
export async function saveProject() { unavailable(); }
export async function saveStep() { unavailable(); }
export async function addUpdate() { unavailable(); }
