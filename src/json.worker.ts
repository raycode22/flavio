import { formatJson, type JsonMode, type JsonResponse } from './jsonFormatter'

self.onmessage = ({ data }: MessageEvent<{ source: string; mode: JsonMode }>) => {
  let response: JsonResponse
  try {
    response = { result: formatJson(data.source, data.mode) }
  } catch (error) {
    if (error instanceof SyntaxError) response = { error: error.message }
    else if (error instanceof RangeError) response = { problem: 'Could not format this size of JSON. Try Compact or a smaller value.' }
    else response = { problem: 'Could not verify the result. Retry with a smaller value.' }
  }
  self.postMessage(response)
}
