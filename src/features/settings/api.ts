import { api } from '@/lib/api'
import type {
  ArcaCheck,
  ArcaSettings,
  CertificateInput,
  FiscalSettings,
  FiscalSettingsInput,
} from '@/features/settings/types'

export function getSettings(signal?: AbortSignal) {
  return api.get<FiscalSettings | null>('/admin/settings', { signal })
}

export function updateSettings(input: FiscalSettingsInput) {
  return api.put<FiscalSettings>('/admin/settings', { body: input })
}

export function getArcaSettings(signal?: AbortSignal) {
  return api.get<ArcaSettings>('/admin/settings/arca', { signal })
}

export function uploadCertificate(input: CertificateInput) {
  return api.put<ArcaSettings>('/admin/settings/arca/certificate', { body: input })
}

export function requestArcaCheck() {
  return api.post<ArcaCheck>('/admin/settings/arca/check')
}
