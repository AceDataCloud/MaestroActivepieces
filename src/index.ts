import { createPiece } from '@activepieces/pieces-framework';
import { aceAuth } from './lib/auth';
import { submitNarratedVideo } from './lib/actions/submit-video';
import { getMaestroTask } from './lib/actions/get-task';

export const maestro = createPiece({
  displayName: 'Maestro',
  description:
    'Submit a narrated video brief and retrieve the original Maestro task through Ace Data Cloud.',
  logoUrl: 'https://cdn.acedata.cloud/uploads/c05acf25-8990-4004-9a29-6fa6865ed66f',
  authors: ['Ace Data Cloud'],
  minimumSupportedRelease: '0.94.0',
  auth: aceAuth,
  actions: [submitNarratedVideo, getMaestroTask],
  triggers: []
});
