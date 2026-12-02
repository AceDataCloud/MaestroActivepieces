import { createAction, Property } from '@activepieces/pieces-framework';
import { aceAuth } from '../auth';
import { retrieveTask } from '../client';

export const getMaestroTask = createAction({
  name: 'get_maestro_task',
  displayName: 'Get Maestro task',
  description: 'Retrieve status and the completed HTTPS video by the original Maestro task ID.',
  auth: aceAuth,
  props: {
    taskId: Property.ShortText({ displayName: 'Original Maestro task ID', required: true })
  },
  async run({ auth, propsValue }) {
    return retrieveTask(propsValue.taskId, auth.secret_text);
  }
});
