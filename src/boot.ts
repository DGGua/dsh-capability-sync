import { createModule } from './module.js';

declare global {
	interface Window {
		__ModuleLoader__: {
			load(mod: { id: string; factory(req: (id: string) => unknown): unknown }): void;
		};
	}
}

window.__ModuleLoader__.load({
	id: 'dsh-capability-sync',
	factory(req) {
		return createModule(req);
	},
});
