import { AxiosError, AxiosHeaders } from "axios"
import { describe, expect, it } from "vitest"

import { ApiRequestError, toApiRequestError } from "./handle-api"

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const headers = new AxiosHeaders()
  return new AxiosError("Request failed", "ERR_BAD_RESPONSE", { headers }, null, {
    status,
    statusText: "",
    headers: {},
    config: { headers },
    data,
  })
}

describe("toApiRequestError parity with the axios path", () => {
  it.each([400, 401, 403, 404, 429, 500, 502])(
    "status %i keeps the same kind",
    (status) => {
      const body = { code: `E_${status}`, message: "Backend message" }
      const viaAxios = ApiRequestError.fromUnknown(axiosErrorWith(status, body))
      const viaServerFn = toApiRequestError({ ...body, status })

      expect(viaServerFn.kind).toBe(viaAxios.kind)
      expect(viaServerFn.status).toBe(status)
      expect(viaServerFn.code).toBe(`E_${status}`)
    }
  )

  it("maps NETWORK_ERROR without a status to the network kind", () => {
    expect(toApiRequestError({ code: "NETWORK_ERROR", message: "" }).kind).toBe(
      "network"
    )
  })

  it("maps a failed RPC (TypeError from fetch) to the network kind", () => {
    expect(toApiRequestError(new TypeError("Failed to fetch")).kind).toBe("network")
  })

  it("keeps the trace id for support references", () => {
    const error = toApiRequestError({
      code: "E",
      message: "m",
      status: 500,
      traceId: "trace-1",
    })
    expect(error.traceId).toBe("trace-1")
  })

  it("returns ApiRequestError instances unchanged", () => {
    const original = new ApiRequestError("X", "m", 400)
    expect(toApiRequestError(original)).toBe(original)
  })
})
