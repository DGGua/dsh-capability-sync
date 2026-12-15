/** Structural types for the DSH client surface this plugin uses (kept dependency-free on purpose). */

export interface EffortOptions {
	type: string;
	values?: string[];
}

export interface DevModelRaw {
	name?: string;
	reasoning?: boolean;
	modalities?: { input?: unknown[] };
	reasoning_options?: EffortOptions[];
}

export interface DevProviderRaw {
	name?: string;
	models?: Record<string, DevModelRaw>;
}

export interface DevModelEntry {
	name: string;
	reasoning: boolean;
	values: string[] | null;
	toggle: boolean;
	input: string[] | null;
}

export interface DevProviderEntry {
	name: string;
	models: Record<string, DevModelEntry>;
	byNorm: Record<string, string>;
}

export interface DevIndex {
	byProvider: Record<string, DevProviderEntry>;
	fetchedAt: number;
}

export interface DevMatch {
	providerId: string;
	modelId: string;
	entry: DevModelEntry;
}

export interface ReasoningSuggestion {
	value: Record<string, string | null> | false;
	levels: string[];
}

export type PathOp =
	| { op: 'set'; path: string[]; value: unknown }
	| { op: 'unset'; path: string[] };

export interface SettingsNamespaceView {
	ns: string;
	value?: Record<string, unknown> | null;
	schema: unknown;
	revision: number;
}

export interface DescribeResponse {
	ok: boolean;
	value?: { writable?: boolean; namespaces: SettingsNamespaceView[] };
	error?: { code: string; message: string };
}

export interface NamespaceViewEntry {
	provider: string;
	settingsNs: string;
	settingsPath: string[];
	declared?: boolean;
}

export interface CatalogModel {
	id: string;
	name?: string;
	reasoning?: { efforts?: { id?: string }[] };
}

export interface CatalogGroup {
	id: string;
	name?: string;
	models: CatalogModel[];
}

export interface CatalogResponse {
	ok: boolean;
	value?: { groups?: CatalogGroup[]; failures?: { id: string; name?: string; message: string }[] };
	error?: { code: string; message: string };
}

export interface MutateResponse {
	ok: boolean;
	value?: SettingsNamespaceView;
	error?: { code: string; message: string };
}

export interface RouteAddress {
	ns: string;
	path: string[];
	declared: boolean;
}

export type RouteState = 'matched' | 'differs' | 'no-match' | 'unsupported';

export interface RouteGroup {
	routeId: string;
	routeName: string;
	models: ModelRowData[];
	matchable: number;
}

export interface CatalogFailure {
	id: string;
	name?: string;
	message: string;
}

export interface SectionSnapshot {
	phase: 'loading' | 'ready';
	started: boolean;
	error: string | null;
	devError: string | null;
	writeError: string | null;
	rowErrors: Record<string, string>;
	writable: boolean;
	routes: RouteGroup[];
	failures: CatalogFailure[];
	index: DevIndex | null;
	busy: boolean;
	busyRows: Set<string>;
	progress: string | null;
}

export interface ModelRowData {
	modelId: string;
	modelName: string;
	catalogModel: CatalogModel;
	loc: LocatedDeclared;
	match: DevMatch | null;
	suggestion: ReasoningSuggestion | null;
	currentInput: string[] | null;
	inputSuggestion: string[] | null;
	unsupported: string | null;
	state: RouteState;
}

export interface LocatedDeclared {
	kind: 'models' | 'override' | 'inherit' | 'declared';
	index?: number;
	value: unknown;
	entry?: Record<string, unknown> | undefined;
}

export interface Translate {
	(key: string): string;
}

/** The slice of the Cordis client context this plugin touches. */
export interface PluginContext {
	effect(fn: () => void | (() => void), label: string): () => void;
	locale: {
		register(ns: string, dicts: Record<string, Record<string, string>>): () => void;
		bind(ns: string): Translate;
	};
	slots: {
		inject(key: string, callback: () => () => void): void;
		register(options: Record<string, unknown>, component: unknown): () => void;
	};
	get(name: string): unknown;
	remote: {
		settings: {
			describe(): Promise<{ ok: boolean; value?: DescribeResponse['value']; error?: { code: string; message: string } }>;
			mutate(ns: string, ops: PathOp[], expectedRevision: number | undefined): Promise<MutateResponse>;
		};
		models: {
			catalog(): Promise<CatalogResponse>;
		};
		llm: {
			listConfigurableProviders(): Promise<{ ok: boolean; value?: NamespaceViewEntry[]; error?: { code: string; message: string } }>;
		};
	};
}
