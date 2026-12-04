import type { IconRequest } from '../IconRequest/IconRequest.ts'
import { getSimpleIconRequestType } from '../GetSimpleIconRequestType/GetSimpleIconRequestType.ts'

export const toSimpleIconRequest = (request: IconRequest): { readonly name: string; readonly type: 1 | 2 } => {
  return {
    name: request.name,
    type: getSimpleIconRequestType(request.type),
  }
}
