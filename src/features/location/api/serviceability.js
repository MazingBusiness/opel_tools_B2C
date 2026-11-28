import { apiClient } from '../../../shared/api/client'

/**
 * @typedef {{
 *   pincode: string,
 *   status: 'serviceable' | 'not_serviceable' | 'unknown',
 *   serviceable: boolean | null,
 *   prepaid: boolean | null,
 *   cod: boolean | null,
 *   city: string | null,
 *   district: string | null,
 *   stateCode: string | null,
 * }} Serviceability
 */

/**
 * Delhivery check via our API (the token stays on the server). `unknown` means
 * Delhivery could not be reached: never treat it as deliverable.
 * @param {string} pincode
 * @returns {Promise<Serviceability>}
 */
export async function checkServiceability(pincode) {
  const { data } = await apiClient.get(`/api/v1/serviceability/${encodeURIComponent(pincode)}`)
  const d = data?.data ?? {}
  return {
    pincode: String(d.pincode ?? pincode),
    status: d.status ?? 'unknown',
    serviceable: d.serviceable ?? null,
    prepaid: d.prepaid ?? null,
    cod: d.cod ?? null,
    city: d.city ?? null,
    district: d.district ?? null,
    stateCode: d.state_code ?? null,
  }
}
