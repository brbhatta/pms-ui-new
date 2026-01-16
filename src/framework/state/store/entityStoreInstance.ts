import { ReduxStateStore } from '@framework/state/store/ReduxStateStore';
import { EntityStore } from './EntityStore';

// Export a singleton EntityStore backed by the ReduxStateStore adapter.
// Consumers can import { entityStore } from '@framework/state/store' or directly
// from this module to perform synchronous reads/writes from non-component code.

const reduxAdapter = new ReduxStateStore();

export const entityStore = new EntityStore(reduxAdapter);

// entityStoreInstance was added temporarily by the assistant and has been reverted.
// The original project did not export a singleton EntityStore this way.

export {};
