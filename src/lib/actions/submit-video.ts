import { createAction, Property } from '@activepieces/pieces-framework';
import { aceAuth } from '../auth';
import { aspects, languages, submitVideo } from '../client';

export const submitNarratedVideo = createAction({
  name: 'submit_narrated_video',
  displayName: 'Submit narrated video',
  description: 'Submit one confirmed Maestro video brief and return the original task ID.',
  auth: aceAuth,
  props: {
    prompt: Property.LongText({ displayName: 'Video brief', required: true }),
    duration: Property.Number({
      displayName: 'Target duration in seconds',
      description: '5 to 300 seconds. Defaults to 30.',
      required: false
    }),
    aspect: Property.StaticDropdown({
      displayName: 'Aspect ratio',
      required: false,
      options: { options: aspects.map((value) => ({ label: value, value })) }
    }),
    language: Property.StaticDropdown({
      displayName: 'Output language',
      required: false,
      options: { options: languages }
    }),
    confirmed: Property.Checkbox({
      displayName: 'Confirm billable generation',
      description: 'Confirm before submitting a new task.',
      required: false
    })
  },
  async run({ auth, propsValue }) {
    return submitVideo(propsValue, auth.secret_text);
  }
});
