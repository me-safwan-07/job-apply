import { getCandidateConfig } from './candidate';

export async function loginUser(email?: string, passwordPlain?: string) {
  const candidate = getCandidateConfig();
  return { success: true, user: candidate };
}

export async function logoutUser() {
  return { success: true };
}

export async function getCurrentUser() {
  return getCandidateConfig();
}
