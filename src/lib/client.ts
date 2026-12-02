import { httpClient } from './secure-http';

const endpoint = 'https://api.acedata.cloud/maestro';
const states = [
  'pending',
  'planning',
  'producing',
  'estimated',
  'expired',
  'succeeded',
  'failed'
] as const;
export const aspects = ['9:16', '16:9', '1:1'];
export const languages = [
  { label: 'Chinese', value: 'zh-cn' },
  { label: 'English', value: 'en' }
];

function record(value: unknown) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function resultRecord(value: unknown) {
  if (typeof value !== 'string') return record(value);
  try {
    return record(JSON.parse(value));
  } catch {
    return undefined;
  }
}

function hasVideoUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password;
}

async function post(path: 'videos' | 'tasks', body: Record<string, unknown>, apiKey: string) {
  const key = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!key || /^Bearer\s/i.test(key))
    throw new Error('Enter the application API key without the Bearer prefix.');
  const response = await httpClient.sendRequest<unknown>({
    method: 'POST',
    url: `${endpoint}/${path}`,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body
  });
  const result = record(response.body);
  return { body: result, traceId: typeof result?.trace_id === 'string' ? result.trace_id : '' };
}

export async function submitVideo(input: Record<string, unknown>, apiKey: string) {
  const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : '';
  const duration = input.duration ?? 30;
  const aspect = input.aspect ?? '9:16';
  const language = input.language ?? 'zh-cn';
  if (!prompt || prompt.length > 8000)
    throw new Error('Enter a video brief of up to 8000 characters.');
  if (
    typeof duration !== 'number' ||
    !Number.isInteger(duration) ||
    duration < 5 ||
    duration > 300
  ) {
    throw new Error('Enter a whole duration from 5 to 300 seconds.');
  }
  if (typeof aspect !== 'string' || !aspects.includes(aspect))
    throw new Error('Choose a supported aspect ratio.');
  if (!languages.some((option) => option.value === language))
    throw new Error('Choose Chinese or English.');
  if (input.confirmed !== true)
    throw new Error('Confirm the billable generation before submitting a Maestro task.');
  // The host can run mapped fields directly. Only the supported public options enter the request.
  const { body, traceId } = await post(
    'videos',
    {
      action: 'generate',
      scenario: 'narrated',
      prompt,
      duration,
      aspect,
      langs: [language]
    },
    apiKey
  );
  const taskId = body?.task_id;
  if (
    body?.success !== true ||
    typeof taskId !== 'string' ||
    !taskId ||
    taskId.trim() !== taskId ||
    taskId.length > 128
  ) {
    throw new Error(
      'Maestro did not return a usable original task ID. Check the original application request before trying again.'
    );
  }
  return { taskId, traceId };
}

export async function retrieveTask(taskIdValue: unknown, apiKey: string) {
  const taskId = typeof taskIdValue === 'string' ? taskIdValue.trim() : '';
  if (!taskId || taskId.length > 128) throw new Error('Enter the original Maestro task ID.');
  const result = await post('tasks', { action: 'retrieve', id: taskId }, apiKey);
  if (!result.body || result.body.id !== taskId)
    throw new Error('Maestro did not return the requested original task ID.');
  const body = result.body;
  const response = resultRecord(body.response);
  if (response?.task_id != null && response.task_id !== taskId)
    throw new Error('Maestro returned a different task ID.');
  const status = states.find((value) => value === body.status);
  if (!status) throw new Error('Maestro returned an unknown task state. Check the original task.');
  const progress = record(body.progress)?.percent;
  const output = {
    taskId,
    status,
    progressPercent:
      typeof progress === 'number' && progress >= 0 && progress <= 100 ? progress : null,
    videoUrl: null as string | null,
    traceId: typeof body.trace_id === 'string' ? body.trace_id : result.traceId
  };
  if (status !== 'succeeded') return output;
  if (response?.success === false || response?.error || body.error)
    return { ...output, status: 'failed' as const };
  const variants = record(response?.data)?.variants;
  const video = Array.isArray(variants)
    ? variants.map(record).find((item) => item?.kind === 'video' && hasVideoUrl(item.output_url))
    : undefined;
  if (!hasVideoUrl(video?.output_url))
    throw new Error('The completed Maestro task has no playable HTTPS video.');
  return { ...output, videoUrl: video.output_url };
}
