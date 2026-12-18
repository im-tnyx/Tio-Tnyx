import { requireCurrentMain } from './common.mjs';
import { requireSigningMode } from '../native/signing-policy.mjs';
if (process.env.QA_REQUESTED_SIGNING !== undefined) {
  requireSigningMode(process.env.QA_REQUESTED_SIGNING);
}
requireCurrentMain();
