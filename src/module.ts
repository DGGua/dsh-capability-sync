/** Capability Sync client module: typed sources bundled into the ModuleLoader entry format. */
import type {
	CatalogModel, CatalogResponse, DevIndex, DevMatch, DevModelEntry, DevProviderEntry, DevProviderRaw,
	LocatedDeclared, ModelRowData, NamespaceViewEntry, PathOp, PluginContext, ReasoningSuggestion,
	RouteAddress, RouteGroup, RouteState, SectionSnapshot, SettingsNamespaceView, Translate,
} from './types.js';

interface ReactApi {
	createElement: H;
	useState<T>(init: T | (() => T)): [T, (value: T | ((prev: T) => T)) => void];
	useEffect(effect: () => void | (() => void), deps?: unknown[]): void;
}

type RequireFn = (id: string) => unknown;
type Component = (props: Record<string, unknown>) => unknown;
type H = (...args: unknown[]) => unknown;

const NS = 'settings.capabilitySync';
const SECTION_ID = 'capability-sync';
const PI_AI_NS = 'llm-pi-ai';
const MODELS_DEV_URL = 'https://models.dev/api.json';
const THINKING_LEVELS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'] as const;
const LEVEL_SET = new Set<string>(THINKING_LEVELS);
const TOGGLE_FALLBACK = ['low', 'medium', 'high'];

interface Dictionary extends Record<string, string> {}

const zh: Dictionary = {
	nav: '能力同步',
	title: '能力同步（models.dev）',
	intro: '读取已配置的模型，与 models.dev 的推理档位与图片输入声明对齐，可一键写入 reasoningEfforts 与 input。',
	loading: '正在读取模型配置…',
	loadFailed: '读取模型配置失败。',
	devLoading: '正在拉取 models.dev 数据…',
	devFailed: '拉取 models.dev 失败。',
	devRetry: '重试',
	refresh: '刷新数据',
	matchedAll: '全部模型已与 models.dev 一致。',
	applyAll: '一键匹配全部',
	applying: '写入中…',
	applyDone: '已写入 {done}/{total} 项，失败 {failed} 项。',
	apply: '应用',
	routeApply: '匹配本路由',
	current: '当前',
	suggested: '建议',
	stateMatched: '一致',
	stateDiffers: '可匹配',
	stateNoMatch: '未收录',
	inherited: '继承目录',
	declared: '已声明',
	declaredOff: '已声明关闭',
	offNative: 'off 原生',
	noReasoning: '无推理',
	source: '数据源',
	provider: 'models.dev 匹配',
	failures: '目录加载失败的路由',
	notWritable: '当前设置不允许写入。',
	writeConflict: '配置已被其他窗口修改，已重新读取，请重试。',
	input: '输入',
	writeMissing: '该路由没有可写的设置地址。',
	stateUnsupported: '不经设置',
	unsupportedPluginRoute: '该路由由提供方插件程序化声明，不经过设置文档，无法写推理档位。',
	unsupportedNoNamespace: '该路由的设置命名空间未加载。',
	unsupportedNoSchema: '该路由的配置表单不含推理档位字段。',
	unsupportedDeclaredMiss: '该模型不在运行中配置的 models 列表里（手改 patch 后需重启宿主重载）；声明式路由不接受 overrides，无法写推理档位。',
	declaredMissEntry: '该模型不在路由已声明的 models 列表中，无法写入。',
	declaredViewMissing: '设置视图中缺少该路由的 models 列表；若刚手改过 patch，请重启宿主后重试。',
	fetchedAt: '拉取于 {value}',
};

const en: Dictionary = {
	nav: 'Capability Sync',
	title: 'Capability Sync (models.dev)',
	intro: 'Align configured models with models.dev reasoning-effort and vision-input declarations, then write reasoningEfforts and input in one click.',
	loading: 'Loading model configuration…',
	loadFailed: 'Failed to load model configuration.',
	devLoading: 'Fetching models.dev…',
	devFailed: 'Failed to fetch models.dev.',
	devRetry: 'Retry',
	refresh: 'Refresh',
	matchedAll: 'All models already match models.dev.',
	applyAll: 'Match all',
	applying: 'Writing…',
	applyDone: 'Wrote {done}/{total}, {failed} failed.',
	apply: 'Apply',
	routeApply: 'Match route',
	current: 'Current',
	suggested: 'Suggested',
	stateMatched: 'Matched',
	stateDiffers: 'Matchable',
	stateNoMatch: 'Unlisted',
	inherited: 'Inherited',
	declared: 'Declared',
	declaredOff: 'Declared off',
	offNative: 'off native',
	noReasoning: 'No reasoning',
	source: 'Source',
	provider: 'models.dev match',
	failures: 'Routes whose catalog failed',
	notWritable: 'Settings are read-only.',
	writeConflict: 'Configuration changed elsewhere; reloaded, please retry.',
	input: 'Input',
	writeMissing: 'This route has no settings address to write.',
	stateUnsupported: 'Not settings-backed',
	unsupportedPluginRoute: 'This route is declared programmatically by its provider plugin and cannot receive reasoning efforts via settings.',
	unsupportedNoNamespace: 'The owning settings namespace of this route is not loaded.',
	unsupportedNoSchema: 'This route\'s settings form has no reasoning-effort field.',
	unsupportedDeclaredMiss: 'This model is not in the live models list of its route (restart the host if you just edited the patch by hand); declared routes accept no overrides, so reasoning efforts cannot be written.',
	declaredMissEntry: 'This model is not in the route\'s declared models list, so nothing can be written.',
	declaredViewMissing: 'The settings view has no declared models list for this route; restart the host if you just edited the patch by hand.',
	fetchedAt: 'Fetched {value}',
};

const DICTIONARIES: Record<string, Dictionary> = { zh, en };

const STYLE = `
.reTitle { font-size: 1.05em; font-weight: 600; margin: 4px 0 2px; }
.reIntro { opacity: .75; margin: 2px 0 8px; font-size: .92em; }
.reCard { border: 1px solid rgba(127,127,127,.28); border-radius: 10px; padding: 12px 14px; margin: 10px 0; }
.reRow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.reToolbar { display: flex; align-items: center; gap: 10px; margin: 8px 0; flex-wrap: wrap; }
.reButton { border: 1px solid rgba(127,127,127,.4); border-radius: 7px; padding: 3px 10px; background: transparent; color: inherit; cursor: pointer; font-size: .9em; }
.reButton:disabled { opacity: .45; cursor: default; }
.reButtonPrimary { background: rgba(36,123,191,.16); border-color: rgba(36,123,191,.55); }
.reModel { border-top: 1px dashed rgba(127,127,127,.22); padding: 8px 0; }
.reModelMain { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.reModelName { font-weight: 600; }
.reModelId { opacity: .6; font-family: monospace; font-size: .85em; }
.reChips { display: inline-flex; gap: 4px; flex-wrap: wrap; align-items: center; }
.reChip { border: 1px solid rgba(127,127,127,.35); border-radius: 999px; padding: 0 8px; font-size: .78em; line-height: 1.5; }
.reArrow { opacity: .5; }
.reBadge { border-radius: 999px; padding: 0 9px; font-size: .78em; line-height: 1.6; }
.reMatch { color: #2e9e5b; border: 1px solid #2e9e5b66; }
.reDiffers { color: #d9862c; border: 1px solid #d9862c66; }
.reNoMatch { opacity: .55; border: 1px solid rgba(127,127,127,.4); }
.reError { color: #c0392b; margin: 6px 0; }
.reNote { opacity: .6; font-size: .85em; margin: 4px 0; }
.reRouteHead { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.reRouteId { opacity: .6; font-family: monospace; font-size: .82em; }
`;

interface SectionStore {
	get(): SectionSnapshot;
	subscribe(listener: (state: SectionSnapshot) => void): () => void;
	loadOnce(): Promise<void>;
	reloadAll(refetchDev: boolean): Promise<void>;
	reloadDev(): Promise<void>;
	applyOne(routeId: string, row: ModelRowData): Promise<void>;
	applyRoute(routeId: string): Promise<void>;
	applyAll(): Promise<void>;
}

interface SectionProps {
	t: Translate;
	store: SectionStore;
	close?: unknown;
}

export function createModule(req: RequireFn): { inject: string[]; apply(ctx: PluginContext): void; helpers: Record<string, unknown> } {
	const React = req('react') as ReactApi;
	const h: H = React.createElement;

	let devCache: DevIndex | null = null;

	function effortOptionsOf(model: { reasoning_options?: { type?: string; values?: unknown[] }[] } | null | undefined): { values: string[] | null; toggle: boolean } {
		const options = Array.isArray(model?.reasoning_options) ? model.reasoning_options : [];
		let values: string[] | null = null;
		let toggle = false;
		for (const option of options) {
			if (option?.type === 'effort' && Array.isArray(option.values)) values = option.values.map(String);
			if (option?.type === 'toggle') toggle = true;
		}
		return { values, toggle };
	}

	function buildDevIndex(data: Record<string, DevProviderRaw> | null): DevIndex {
		const byProvider: Record<string, DevProviderEntry> = {};
		for (const [providerId, provider] of Object.entries(data || {})) {
			const models: Record<string, DevModelEntry> = {};
			const byNorm: Record<string, string> = {};
			for (const [modelId, model] of Object.entries(provider?.models || {})) {
				const { values, toggle } = effortOptionsOf(model);
				const rawInput = model?.modalities?.input;
				const devInput = Array.isArray(rawInput)
					? rawInput.filter((item): item is string => item === 'text' || item === 'image')
					: null;
				models[modelId] = {
					name: typeof model?.name === 'string' ? model.name : modelId,
					reasoning: model?.reasoning === true,
					values,
					toggle,
					input: devInput && devInput.length > 0 ? devInput : null,
				};
				byNorm[modelId.toLowerCase().replace(/\./g, '-')] = modelId;
			}
			byProvider[providerId] = { name: provider?.name || providerId, models, byNorm };
		}
		return { byProvider, fetchedAt: Date.now() };
	}

	async function fetchDevIndex(): Promise<DevIndex> {
		if (devCache) return devCache;
		const res = await fetch(MODELS_DEV_URL, { headers: { accept: 'application/json' } });
		if (!res.ok) throw new Error(`models.dev HTTP ${res.status}`);
		devCache = buildDevIndex(await res.json());
		return devCache;
	}

	const PROVIDER_ALIASES: Record<string, string> = {
		zhipu: 'zhipuai', zai: 'zhipuai', bigmodel: 'zhipuai', glm: 'zhipuai',
		moonshot: 'moonshotai', kimi: 'moonshotai',
		gemini: 'google', claude: 'anthropic', gpt: 'openai', oai: 'openai', ds: 'deepseek',
	};

	function providerCandidates(routeId: unknown, index: DevIndex): string[] {
		const id = String(routeId || '').trim().toLowerCase();
		const out: string[] = [];
		const push = (v: string): void => { if (v && index.byProvider[v] && !out.includes(v)) out.push(v); };
		push(id);
		if (PROVIDER_ALIASES[id]) push(PROVIDER_ALIASES[id]);
		for (const key of Object.keys(index.byProvider)) {
			if (Math.min(key.length, id.length) >= 4 && (id.includes(key) || key.includes(id))) push(key);
		}
		return out;
	}

	function idCandidates(rawId: unknown): string[] {
		const lower = String(rawId || '').trim().toLowerCase();
		const base = lower.replace(/@[a-z0-9]+$/, '');
		const out: string[] = [];
		const push = (v: string): void => { if (v && !out.includes(v)) out.push(v); };
		push(base);
		push(base.replace(/-\d{8}$/, ''));
		push(base.replace(/:free$/, ''));
		push(base.replace(/[-_]latest$/, ''));
		push(base.replace(/\./g, '-'));
		const slash = base.indexOf('/');
		if (slash >= 0) {
			const tail = base.slice(slash + 1);
			push(tail);
			push(tail.replace(/\./g, '-'));
		}
		return out;
	}

	const FAMILY_HINTS: [string, string][] = [
		['claude', 'anthropic'], ['gemini', 'google'], ['gpt-', 'openai'], ['chatgpt', 'openai'],
		['grok', 'xai'], ['glm', 'zhipuai'], ['kimi', 'moonshotai'], ['deepseek', 'deepseek'],
		['qwen', 'alibaba'], ['mistral', 'mistral'],
	];

	function familyHintOf(modelId: unknown): string | null {
		const id = String(modelId || '').toLowerCase();
		for (const [prefix, provider] of FAMILY_HINTS) {
			if (id.includes(prefix)) return provider;
		}
		return null;
	}

	function lookupCandidate(provider: DevProviderEntry, candidate: string): string | null {
		if (provider.models[candidate]) return candidate;
		const real = provider.byNorm[candidate];
		return real && provider.models[real] ? real : null;
	}

	function matchDevModel(routeId: unknown, modelId: unknown, index: DevIndex | null): DevMatch | null {
		if (!index) return null;
		const candidates = idCandidates(modelId);
		for (const providerId of providerCandidates(routeId, index)) {
			const provider = index.byProvider[providerId];
			for (const candidate of candidates) {
				const real = lookupCandidate(provider, candidate);
				if (real) return { providerId, modelId: real, entry: provider.models[real] };
			}
		}
		// Route unknown to models.dev (gateways): fall back to an id scan across providers.
		const hits: DevMatch[] = [];
		for (const providerId of Object.keys(index.byProvider)) {
			const provider = index.byProvider[providerId];
			for (const candidate of candidates) {
				const real = lookupCandidate(provider, candidate);
				if (real) { hits.push({ providerId, modelId: real, entry: provider.models[real] }); break; }
			}
		}
		if (hits.length === 0) return null;
		const id = String(routeId || '').toLowerCase();
		const related = hits.find((hit) => hit.providerId.includes(id) || id.includes(hit.providerId));
		if (related) return related;
		const hint = familyHintOf(modelId);
		const hinted = hint ? hits.find((hit) => hit.providerId === hint || hit.providerId.includes(hint)) : null;
		return hinted || hits.sort((a, b) => a.providerId.localeCompare(b.providerId))[0];
	}

	function suggestEfforts(entry: DevModelEntry | undefined): ReasoningSuggestion | null {
		if (!entry) return null;
		if (!entry.reasoning) return { value: false, levels: [] };
		const accepted = (entry.values || []).filter((v) => LEVEL_SET.has(v));
		const levels = accepted.length > 0 ? THINKING_LEVELS.filter((l) => accepted.includes(l)) : [...TOGGLE_FALLBACK];
		const efforts: Record<string, string | null> = { off: null };
		for (const level of levels) efforts[level] = level;
		return { value: efforts, levels };
	}

	function locateDeclared(profile: Record<string, unknown> | null, modelId: string): LocatedDeclared {
		const list = Array.isArray(profile?.models) ? profile.models as Record<string, unknown>[] : null;
		if (list) {
			let index = list.findIndex((m) => m && m.id === modelId);
			if (index < 0) {
				const wanted = new Set(idCandidates(modelId));
				index = list.findIndex((m) => m && m.id && wanted.has(String(m.id).toLowerCase()));
			}
			if (index >= 0) return { kind: 'models', index, value: list[index]?.reasoningEfforts, entry: list[index] };
			// A declared route spells every model out in its models list; pi-ai refuses overrides beside it.
			return { kind: 'declared', value: undefined };
		}
		const overrides = profile?.modelOverrides as Record<string, Record<string, unknown>> | undefined;
		if (overrides && Object.prototype.hasOwnProperty.call(overrides, modelId)) {
			return { kind: 'override', value: overrides[modelId]?.reasoningEfforts, entry: overrides[modelId] };
		}
		return { kind: 'inherit', value: undefined };
	}

	function canonicalValue(v: unknown): string {
		if (v === null || v === undefined || typeof v !== 'object') return JSON.stringify(v ?? null);
		const out: Record<string, unknown> = {};
		for (const key of Object.keys(v as Record<string, unknown>).sort()) out[key] = (v as Record<string, unknown>)[key];
		return JSON.stringify(out);
	}

	function sameValue(a: unknown, b: unknown): boolean {
		return canonicalValue(a) === canonicalValue(b);
	}

	function allowedLevelsOf(schema: unknown, nsView: SettingsNamespaceView | undefined, levelsPath: string[]): string[] | null {
		if (!schema || !nsView) return null;
		try {
			const service = schema as { rehydrate(s: unknown): unknown; nodeAtPath(root: unknown, path: string[]): unknown };
			const rehydrated = service.rehydrate(nsView.schema);
			const node = service.nodeAtPath(rehydrated, levelsPath) as { list?: { type?: string; sKey?: { list?: { value?: unknown }[] } }[] } | undefined;
			const dict = (node?.list ?? []).find((branch) => branch.type === 'dict');
			const values = (dict?.sKey?.list ?? []).map((entry) => entry.value).filter((v): v is string => typeof v === 'string');
			return values;
		} catch {
			return null;
		}
	}

	function catalogLevelIds(model: CatalogModel | undefined): string[] {
		const efforts = model?.reasoning?.efforts;
		return Array.isArray(efforts) ? efforts.map((e) => String(e?.id || '')).filter((id) => LEVEL_SET.has(id)) : [];
	}

	function rowStateOf(loc: LocatedDeclared, match: DevMatch | null, suggestion: ReasoningSuggestion | null, model: CatalogModel): RouteState {
		if (!match || !suggestion) return 'no-match';
		if (suggestion.value === false) {
			const effectiveOff = !model?.reasoning || loc.value === false;
			return effectiveOff ? 'matched' : 'differs';
		}
		if (loc.value !== undefined) return sameValue(loc.value, suggestion.value) ? 'matched' : 'differs';
		const current = catalogLevelIds(model);
		const same = current.length === suggestion.levels.length && suggestion.levels.every((l) => current.includes(l));
		return same ? 'matched' : 'differs';
	}

	function buildRows(catalog: CatalogResponse['value'] | undefined, resolveRoute: (routeId: string) => { profile: Record<string, unknown> | null; allowed: string[] | null; unsupported: string | null }, index: DevIndex | null, declaredMissNote: string): RouteGroup[] {
		const routes: RouteGroup[] = [];
		for (const group of catalog?.groups || []) {
			const { profile, allowed, unsupported } = resolveRoute(group.id);
			const models = (group.models || []).map((model) => {
				const loc = locateDeclared(profile, model.id);
				const match = matchDevModel(group.id, model.id, index);
				let suggestion = suggestEfforts(match?.entry);
				if (suggestion && suggestion.value !== false && allowed !== null) {
					const levels = suggestion.levels.filter((l) => allowed.includes(l));
					suggestion = levels.length > 0
						? { value: Object.assign({ off: null }, ...levels.map((l) => ({ [l]: l }))), levels }
						: null;
				}
				const currentInput = Array.isArray(loc.entry?.input) ? loc.entry.input.filter((item): item is string => typeof item === 'string') : null;
				const devInput = match?.entry?.input || null;
				// Vision matching only adds image support; it never narrows a working declaration.
				const inputSuggestion = devInput && devInput.includes('image') && currentInput !== null && !currentInput.includes('image')
					? (currentInput.includes('text') ? [...currentInput, 'image'] : ['text', 'image'])
					: null;
				const routeUnsupported = unsupported || (loc.kind === 'declared' ? declaredMissNote : null);
				let state = routeUnsupported ? 'unsupported' as const : rowStateOf(loc, match, suggestion, model);
				if (state === 'matched' && inputSuggestion) state = 'differs';
				return {
					modelId: model.id,
					modelName: model.name || model.id,
					catalogModel: model,
					loc,
					match,
					suggestion,
					currentInput,
					inputSuggestion,
					unsupported: routeUnsupported,
					state,
				};
			});
			routes.push({
				routeId: group.id,
				routeName: group.name || group.id,
				models,
				matchable: models.filter((m) => m.state === 'differs').length,
			});
		}
		return routes;
	}

	function buildOps(profile: Record<string, unknown> | null, basePath: string[], modelId: string, loc: LocatedDeclared, suggestion: ReasoningSuggestion | null, inputSuggestion: string[] | null): PathOp[] | null {
		if (loc.kind === 'models') {
			const list = ((profile?.models as Record<string, unknown>[] | undefined) || []).map((m, i) => (
				i === loc.index
					? {
						...m,
						...(suggestion ? { reasoningEfforts: suggestion.value } : {}),
						...(inputSuggestion ? { input: inputSuggestion } : {}),
					}
					: m
			));
			return [{ op: 'set', path: [...basePath, 'models'], value: list }];
		}
		if (Array.isArray(profile?.models) && (profile.models as unknown[]).length > 0) {
			// Declared route: pi-ai refuses modelOverrides beside a models list.
			return null;
		}
		const ops: PathOp[] = [];
		if (suggestion) ops.push({ op: 'set', path: [...basePath, 'modelOverrides', modelId, 'reasoningEfforts'], value: suggestion.value });
		if (inputSuggestion) ops.push({ op: 'set', path: [...basePath, 'modelOverrides', modelId, 'input'], value: inputSuggestion });
		return ops.length > 0 ? ops : null;
	}

	function fmt(t: Translate, key: string, vars: Record<string, unknown>): string {
		return t(key).replace(/\{(\w+)\}/g, (m, name) => (vars && vars[name] !== undefined ? String(vars[name]) : m));
	}

	function Chips({ items }: { items: string[] }): unknown {
		return h('span', { className: 'reChips' }, items.map((item, i) => (
			h('span', { key: `${item}:${i}`, className: 'reChip' }, item)
		)));
	}

	function currentChips(t: Translate, row: ModelRowData, model: CatalogModel): { tag: string; chips: string[] } {
		const value = row.loc.value;
		if (value === false) return { tag: t('declaredOff'), chips: [] };
		if (value !== undefined && value !== null && typeof value === 'object') {
			const entries = Object.entries(value as Record<string, unknown>).filter(([, wire]) => wire !== null && wire !== undefined);
			const chips = entries.map(([level, wire]) => (level === wire ? level : `${level}:${wire}`));
			const off = Object.prototype.hasOwnProperty.call(value, 'off') && (value as Record<string, unknown>).off === null ? [t('offNative')] : [];
			return { tag: t('declared'), chips: [...off, ...chips] };
		}
		if (!model?.reasoning) return { tag: t('noReasoning'), chips: [] };
		return { tag: t('inherited'), chips: catalogLevelIds(model) };
	}

	function NavIcon({ size }: { size?: number }): unknown {
		const s = size || 16;
		return h('svg', { width: s, height: s, viewBox: '0 0 16 16', 'aria-hidden': true },
			h('g', { stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' },
				h('line', { x1: 2, y1: 4, x2: 7, y2: 4 }),
				h('line', { x1: 9.5, y1: 4, x2: 14, y2: 4, opacity: .45 }),
				h('line', { x1: 2, y1: 8, x2: 10, y2: 8 }),
				h('line', { x1: 12, y1: 8, x2: 14, y2: 8, opacity: .45 }),
				h('line', { x1: 2, y1: 12, x2: 5, y2: 12 }),
				h('line', { x1: 7, y1: 12, x2: 14, y2: 12, opacity: .45 }),
			),
		);
	}

	function ModelRow({ t, row, model, busy, writable, onApply, rowError }: { t: Translate; row: ModelRowData; model: CatalogModel; busy: boolean; writable: boolean; onApply: (row: ModelRowData) => void; rowError: string | null }): unknown {
		const current = currentChips(t, row, model);
		const suggestedChips = row.suggestion
			? (row.suggestion.value === false ? [t('declaredOff')] : [t('offNative'), ...row.suggestion.levels])
			: [];
		const stateClass = row.state === 'matched' ? 'reBadge reMatch'
			: row.state === 'differs' ? 'reBadge reDiffers' : 'reBadge reNoMatch';
		const stateText = row.state === 'matched' ? t('stateMatched')
			: row.state === 'differs' ? t('stateDiffers') : row.state === 'unsupported' ? t('stateUnsupported') : t('stateNoMatch');
		const canApply = writable && row.state === 'differs' && !!(row.suggestion || row.inputSuggestion);
		const showInput = row.currentInput !== null || !!row.inputSuggestion;
		return h('div', { className: 'reModel' },
			h('div', { className: 'reModelMain' },
				h('span', { className: 'reModelName' }, row.modelName),
				h('span', { className: 'reModelId' }, row.modelId),
				h('span', { className: stateClass }, stateText),
				row.match ? h('span', { className: 'reNote' }, `${t('provider')}: ${row.match.providerId}/${row.match.modelId}`) : null,
			),
			row.unsupported ? h('div', { className: 'reNote' }, row.unsupported) : null,
			showInput ? h('div', { className: 'reRow' },
				h('span', { className: 'reNote' }, `${t('input')}${row.currentInput ? '' : ' · ?'}`),
				h(Chips, { items: row.currentInput && row.currentInput.length > 0 ? row.currentInput : ['—'] }),
				row.inputSuggestion ? h('span', { className: 'reArrow' }, '→') : null,
				row.inputSuggestion ? h(Chips, { items: row.inputSuggestion }) : null,
			) : null,
			h('div', { className: 'reRow' },
				h('span', { className: 'reNote' }, `${t('current')}${current.tag ? ` · ${current.tag}` : ''}`),
				h(Chips, { items: current.chips.length > 0 ? current.chips : [current.tag || '—'] }),
				canApply && row.suggestion ? h('span', { className: 'reArrow' }, '→') : null,
				canApply && row.suggestion ? h('span', { className: 'reNote' }, t('suggested')) : null,
				canApply && row.suggestion ? h(Chips, { items: suggestedChips }) : null,
				h('span', { style: { flex: '1 1 auto' } }),
				h('button', {
					className: 'reButton reButtonPrimary',
					disabled: !canApply || busy,
					onClick: () => onApply(row),
				}, busy ? t('applying') : t('apply')),
			),
			rowError ? h('div', { className: 'reError' }, rowError) : null,
		);
	}


	function Section({ t, store }: SectionProps): unknown {
		const [snap, setSnap] = React.useState<SectionSnapshot>(() => store.get());
		React.useEffect(() => store.subscribe(setSnap), [store]);
		React.useEffect(() => { void store.loadOnce(); }, [store]);
		const routes = snap.routes || [];
		const differsTotal = routes.reduce((n, route) => n + route.matchable, 0);
		const writable = snap.writable;
		return h('div', { className: 'reSection' },
			h('div', { className: 'reTitle' }, t('title')),
			h('div', { className: 'reIntro' }, t('intro')),
			snap.error ? h('div', { className: 'reError', role: 'alert' }, `${t('loadFailed')} ${snap.error}`) : null,
			snap.devError ? h('div', { className: 'reError', role: 'alert' },
				`${t('devFailed')} ${snap.devError} `,
				h('button', { className: 'reButton', onClick: () => { void store.reloadDev(); } }, t('devRetry')),
			) : null,
			h('div', { className: 'reToolbar' },
				h('button', {
					className: 'reButton reButtonPrimary',
					disabled: !writable || snap.busy || snap.phase !== 'ready' || differsTotal === 0,
					onClick: () => { void store.applyAll(); },
				}, snap.busy ? t('applying') : t('applyAll')),
				h('button', { className: 'reButton', disabled: snap.busy, onClick: () => { void store.reloadAll(true); } }, t('refresh')),
				snap.index
					? h('span', { className: 'reNote' }, `${t('source')}: models.dev · ${fmt(t, 'fetchedAt', { value: new Date(snap.index.fetchedAt).toLocaleString() })}`)
					: h('span', { className: 'reNote' }, t('devLoading')),
				snap.progress ? h('span', { className: 'reNote' }, snap.progress) : null,
				!writable ? h('span', { className: 'reBadge reNoMatch' }, t('notWritable')) : null,
			),
			snap.writeError ? h('div', { className: 'reError', role: 'alert' }, snap.writeError) : null,
			snap.phase === 'loading' ? h('div', { className: 'reNote' }, t('loading')) : null,
			snap.phase === 'ready' && differsTotal === 0 && !snap.error && !snap.devError
				? h('div', { className: 'reNote' }, t('matchedAll')) : null,
			routes.map((route) => h('div', { className: 'reCard', key: route.routeId },
				h('div', { className: 'reRouteHead' },
					h('span', { className: 'reModelName' }, route.routeName),
					h('span', { className: 'reRouteId' }, route.routeId),
					h('span', { style: { flex: '1 1 auto' } }),
					h('button', {
						className: 'reButton',
						disabled: !writable || snap.busy || route.matchable === 0,
						onClick: () => { void store.applyRoute(route.routeId); },
					}, t('routeApply')),
				),
				route.models.map((row) => h(ModelRow, {
					key: row.modelId, t, row, model: row.catalogModel,
					busy: snap.busyRows.has(`${route.routeId}:${row.modelId}`),
					writable, onApply: (next: ModelRowData) => { void store.applyOne(route.routeId, next); },
					rowError: snap.rowErrors[`${route.routeId}:${row.modelId}`] ?? null,
				})),
			)),
			snap.failures.length > 0 ? h('div', { className: 'reCard' },
				h('div', { className: 'reModelName' }, t('failures')),
				snap.failures.map((failure) => h('div', { className: 'reNote', key: failure.id }, `${failure.name || failure.id}: ${failure.message}`)),
			) : null,
		);
	}

	function messageOf(error: unknown): string {
		return error instanceof Error ? error.message : String(error);
	}

	function createSectionStore(ctx: PluginContext, t: Translate, getSchema: () => unknown): SectionStore {
		let state: SectionSnapshot = {
			phase: 'loading', started: false, error: null, devError: null, writeError: null, rowErrors: {},
			writable: true, routes: [], failures: [], index: null,
			busy: false, busyRows: new Set(), progress: null,
		};
		let viewsByNs = new Map<string, SettingsNamespaceView>();
		let addressByRoute = new Map<string, RouteAddress>();
		let catalog: CatalogResponse['value'] | null = null;
		const listeners = new Set<(next: SectionSnapshot) => void>();
		const publish = (): void => { for (const listener of listeners) listener(state); };
		const set = (patch: Partial<SectionSnapshot>): void => { state = { ...state, ...patch }; publish(); };

		const addressOf = (routeId: string): RouteAddress => addressByRoute.get(routeId) || { ns: PI_AI_NS, path: ['providers', routeId], declared: false };
		const profileAt = (nsView: SettingsNamespaceView | undefined, path: string[]): Record<string, unknown> | undefined => {
			const node = path.reduce<unknown>((acc, key) => (
				acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined
			), nsView?.value);
			return node && typeof node === 'object' ? node as Record<string, unknown> : undefined;
		};
		const resolveRoute = (routeId: string): { profile: Record<string, unknown> | null; allowed: string[] | null; unsupported: string | null } => {
			const addr = addressOf(routeId);
			const nsView = viewsByNs.get(addr.ns);
			const schema = getSchema();
			const allowed = allowedLevelsOf(schema, nsView, [...addr.path, 'models', '0', 'reasoningEfforts']);
			let unsupported: string | null = null;
			if (!addressByRoute.has(routeId)) unsupported = t('unsupportedPluginRoute');
			else if (!nsView) unsupported = t('unsupportedNoNamespace');
			else if (allowed !== null && allowed.length === 0) unsupported = t('unsupportedNoSchema');
			else if (addr.declared && !Array.isArray(profileAt(nsView, addr.path)?.models)) unsupported = t('declaredViewMissing');
			return { profile: profileAt(nsView, addr.path) || null, allowed, unsupported };
		};

		async function load(): Promise<void> {
			set({ error: null });
			try {
				const [describeRes, catalogRes, dirRes] = await Promise.all([
					ctx.remote.settings.describe(),
					ctx.remote.models.catalog(),
					ctx.remote.llm.listConfigurableProviders(),
				]);
				if (!describeRes.ok || !describeRes.value) throw new Error(describeRes.error?.message || 'settings describe failed');
				if (!catalogRes.ok || !catalogRes.value) throw new Error(catalogRes.error?.message || 'model catalog failed');
				const describe = describeRes.value;
				const nextCatalog = catalogRes.value;
				viewsByNs = new Map(describe.namespaces.map((ns) => [ns.ns, ns]));
				if (dirRes.ok && dirRes.value) {
					addressByRoute = new Map();
					for (const entry of dirRes.value) {
						if (entry?.provider) {
							addressByRoute.set(entry.provider, {
								ns: entry.settingsNs,
								path: [...(entry.settingsPath || [])],
								declared: entry.declared === true,
							});
						}
					}
				}
				catalog = nextCatalog;
				let index: DevIndex | null = null;
				let devError: string | null = null;
				try {
					index = await fetchDevIndex();
				} catch (error) {
					devError = messageOf(error);
				}
				set({
					phase: 'ready',
					started: true,
					writable: describe.writable !== false && viewsByNs.size > 0,
					routes: buildRows(nextCatalog, resolveRoute, index, t('unsupportedDeclaredMiss')),
					failures: nextCatalog.failures || [],
					index,
					devError,
				});
			} catch (error) {
				set({ phase: 'ready', started: true, error: messageOf(error) });
			}
		}

		async function writeOne(routeId: string, row: ModelRowData): Promise<string> {
			const suggestion = row.suggestion;
			if (!suggestion && !row.inputSuggestion) return 'missing';
			const addr = addressOf(routeId);
			const nsView = viewsByNs.get(addr.ns);
			if (!nsView) return 'missing';
			const profile = profileAt(nsView, addr.path) || null;
			const loc = locateDeclared(profile, row.modelId);
			const ops = buildOps(profile, addr.path, row.modelId, loc, suggestion, row.inputSuggestion);
			if (!ops) return t('declaredMissEntry');
			if (ops[0].path.includes('modelOverrides') && addr.declared) return t('declaredViewMissing');
			const response = await ctx.remote.settings.mutate(addr.ns, ops, nsView.revision);
			if (response.ok && response.value) {
				viewsByNs.set(addr.ns, response.value);
				return 'ok';
			}
			if (response.error?.code === 'settings/conflict') {
				await load();
				return 'conflict';
			}
			throw new Error(response.error?.message || 'settings write failed');
		}

		async function applyRows(rows: { routeId: string; row: ModelRowData }[]): Promise<void> {
			const keyOf = (routeId: string, row: ModelRowData): string => `${routeId}:${row.modelId}`;
			const busyRows = new Set(state.busyRows);
			for (const { routeId, row } of rows) busyRows.add(keyOf(routeId, row));
			const rowErrors = { ...state.rowErrors };
			for (const { routeId, row } of rows) delete rowErrors[keyOf(routeId, row)];
			set({ busy: true, busyRows, progress: t('applying'), writeError: null, rowErrors });
			let done = 0;
			let failed = 0;
			let conflict = false;
			let lastError: string | null = null;
			for (const { routeId, row } of rows) {
				try {
					const outcome = await writeOne(routeId, row);
					if (outcome === 'ok') done += 1;
					else if (outcome === 'conflict') conflict = true;
					else {
						failed += 1;
						const message = outcome === 'missing' ? t('writeMissing') : outcome;
						rowErrors[keyOf(routeId, row)] = message;
						lastError = lastError || message;
					}
				} catch (error) {
					failed += 1;
					const message = messageOf(error);
					rowErrors[keyOf(routeId, row)] = message;
					lastError = lastError || message;
				}
				busyRows.delete(keyOf(routeId, row));
				set({ busyRows: new Set(busyRows), progress: fmt(t, 'applyDone', { done, total: rows.length, failed }) });
			}
			if (done > 0) {
				try {
					const catalogRes = await ctx.remote.models.catalog();
					if (catalogRes.ok && catalogRes.value) catalog = catalogRes.value;
				} catch { /* keep the previous catalog for display */ }
			}
			set({
				busy: false,
				busyRows: new Set(),
				routes: buildRows(catalog ?? undefined, resolveRoute, state.index, t('unsupportedDeclaredMiss')),
				rowErrors,
				writeError: failed > 0 && lastError ? lastError : null,
				progress: conflict ? t('writeConflict') : fmt(t, 'applyDone', { done, total: rows.length, failed }),
			});
		}

		return {
			get: () => state,
			subscribe(listener) {
				listeners.add(listener);
				listener(state);
				return () => { listeners.delete(listener); };
			},
			loadOnce() {
				if (!state.busy) return load();
				return Promise.resolve();
			},
			reloadAll(refetchDev) {
				if (refetchDev) devCache = null;
				return load();
			},
			reloadDev() {
				devCache = null;
				return load();
			},
			applyOne(routeId, row) {
				return applyRows([{ routeId, row }]);
			},
			applyRoute(routeId) {
				const route = state.routes.find((item) => item.routeId === routeId);
				const rows = (route?.models || []).filter((row) => row.state === 'differs').map((row) => ({ routeId, row }));
				return applyRows(rows);
			},
			applyAll() {
				const rows: { routeId: string; row: ModelRowData }[] = [];
				for (const route of state.routes) {
					for (const row of route.models) {
						if (row.state === 'differs') rows.push({ routeId: route.routeId, row });
					}
				}
				return applyRows(rows);
			},
		};
	}

	function apply(ctx: PluginContext): void {
		ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'capability-sync: copy');
		ctx.effect(() => {
			const tag = document.createElement('style');
			tag.dataset.plugin = 'dsh-capability-sync';
			tag.textContent = STYLE;
			document.head.append(tag);
			return () => tag.remove();
		}, 'capability-sync: style');
		const t = ctx.locale.bind(NS);
		const getSchema = (): unknown => {
			try {
				return ctx.get('settingsSchema');
			} catch {
				return null;
			}
		};
		const store = createSectionStore(ctx, t, getSchema);
		ctx.slots.inject('settings.section', () =>
			ctx.slots.register(
				{
					name: 'settings.section',
					id: SECTION_ID,
					order: 11,
					label: () => t('nav'),
					locale: NS,
					inject: () => ({ t, store }),
				},
				Section,
			),
		);
		ctx.slots.inject('settings.section.icon', () =>
			ctx.slots.register({ name: 'settings.section.icon', id: SECTION_ID }, NavIcon),
		);
	}

	return {
		inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.models', 'remote.llm', 'settingsSchema'],
		apply,
		helpers: {
			buildDevIndex, effortOptionsOf, providerCandidates, idCandidates,
			matchDevModel, suggestEfforts, locateDeclared, rowStateOf, buildRows, buildOps,
		},
	};
}
