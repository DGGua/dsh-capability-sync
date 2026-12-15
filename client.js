window.__ModuleLoader__.load({
	id: 'dsh-capability-sync',
	factory(require) {
		const React = require('react');
		const h = React.createElement;

		const NS = 'settings.capabilitySync';
		const SECTION_ID = 'capability-sync';
		const PI_AI_NS = 'llm-pi-ai';
		const MODELS_DEV_URL = 'https://models.dev/api.json';
		const THINKING_LEVELS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
		const LEVEL_SET = new Set(THINKING_LEVELS);
		const TOGGLE_FALLBACK = ['low', 'medium', 'high'];

		const zh = {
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
			input: '输入',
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
			writeMissing: '该路由没有可写的设置地址。',
			declaredMissEntry: '该模型不在路由已声明的 models 列表中，无法写入。',
			declaredViewMissing: '设置视图中缺少该路由的 models 列表；若刚手改过 patch，请重启宿主后重试。',
			stateUnsupported: '不经设置',
			unsupportedPluginRoute: '该路由由提供方插件程序化声明，不经过设置文档，无法写推理档位。',
			unsupportedNoNamespace: '该路由的设置命名空间未加载。',
			unsupportedNoSchema: '该路由的配置表单不含推理档位字段。',
			unsupportedDeclaredMiss: '该模型不在运行中配置的 models 列表里（手改 patch 后需重启宿主重载）；声明式路由不接受 overrides，无法写推理档位。',
			fetchedAt: '拉取于 {value}',
		};
		const en = {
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
			input: 'Input',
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
			writeMissing: 'This route has no settings address to write.',
			declaredMissEntry: 'This model is not in the route\'s declared models list, so nothing can be written.',
			declaredViewMissing: 'The settings view has no declared models list for this route; restart the host if you just edited the patch by hand.',
			stateUnsupported: 'Not settings-backed',
			unsupportedPluginRoute: 'This route is declared programmatically by its provider plugin and cannot receive reasoning efforts via settings.',
			unsupportedNoNamespace: 'The owning settings namespace of this route is not loaded.',
			unsupportedNoSchema: 'This route\'s settings form has no reasoning-effort field.',
			unsupportedDeclaredMiss: 'This model is not in the route\'s declared models list; a declared route accepts no overrides, so reasoning efforts cannot be written.',
			fetchedAt: 'Fetched {value}',
		};
		const DICTIONARIES = { zh, en };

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
.reChipDim { opacity: .6; }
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

		let devCache = null;

		function effortOptionsOf(model) {
			const options = Array.isArray(model?.reasoning_options) ? model.reasoning_options : [];
			let values = null;
			let toggle = false;
			for (const option of options) {
				if (option?.type === 'effort' && Array.isArray(option.values)) values = option.values.map(String);
				if (option?.type === 'toggle') toggle = true;
			}
			return { values, toggle };
		}

		function buildDevIndex(data) {
			const byProvider = {};
			for (const [providerId, provider] of Object.entries(data || {})) {
				const models = {};
				const byNorm = {};
				for (const [modelId, model] of Object.entries(provider?.models || {})) {
					const { values, toggle } = effortOptionsOf(model);
					const devInput = Array.isArray(model?.modalities?.input)
						? model.modalities.input.filter((m) => m === 'text' || m === 'image')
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

		async function fetchDevIndex() {
			if (devCache) return devCache;
			const res = await fetch(MODELS_DEV_URL, { headers: { accept: 'application/json' } });
			if (!res.ok) throw new Error(`models.dev HTTP ${res.status}`);
			devCache = buildDevIndex(await res.json());
			return devCache;
		}

		const PROVIDER_ALIASES = {
			zhipu: 'zhipuai', zai: 'zhipuai', bigmodel: 'zhipuai', glm: 'zhipuai',
			moonshot: 'moonshotai', kimi: 'moonshotai',
			gemini: 'google', claude: 'anthropic', gpt: 'openai', oai: 'openai', ds: 'deepseek',
		};

		function providerCandidates(routeId, index) {
			const id = String(routeId || '').trim().toLowerCase();
			const out = [];
			const push = (v) => { if (v && index.byProvider[v] && !out.includes(v)) out.push(v); };
			push(id);
			if (PROVIDER_ALIASES[id]) push(PROVIDER_ALIASES[id]);
			for (const key of Object.keys(index.byProvider)) {
				if (Math.min(key.length, id.length) >= 4 && (id.includes(key) || key.includes(id))) push(key);
			}
			return out;
		}

		function idCandidates(rawId) {
			const lower = String(rawId || '').trim().toLowerCase();
			const base = lower.replace(/@[a-z0-9]+$/, '');
			const out = [];
			const push = (v) => { if (v && !out.includes(v)) out.push(v); };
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

		const FAMILY_HINTS = [
			['claude', 'anthropic'], ['gemini', 'google'], ['gpt-', 'openai'], ['chatgpt', 'openai'],
			['grok', 'xai'], ['glm', 'zhipuai'], ['kimi', 'moonshotai'], ['deepseek', 'deepseek'],
			['qwen', 'alibaba'], ['mistral', 'mistral'],
		];

		function familyHintOf(modelId) {
			const id = String(modelId || '').toLowerCase();
			for (const [prefix, provider] of FAMILY_HINTS) {
				if (id.includes(prefix)) return provider;
			}
			return null;
		}

		function lookupCandidate(provider, candidate) {
			const models = provider.models;
			if (models[candidate]) return candidate;
			const real = provider.byNorm[candidate];
			return real && models[real] ? real : null;
		}

		function matchDevModel(routeId, modelId, index) {
			const candidates = idCandidates(modelId);
			for (const providerId of providerCandidates(routeId, index)) {
				const provider = index.byProvider[providerId];
				for (const candidate of candidates) {
					const real = lookupCandidate(provider, candidate);
					if (real) return { providerId, modelId: real, entry: provider.models[real] };
				}
			}
			// Route unknown to models.dev (gateways): fall back to an id scan across providers.
			const hits = [];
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

		function suggestEfforts(entry) {
			if (!entry) return null;
			if (!entry.reasoning) return { value: false, levels: [] };
			const accepted = (entry.values || []).filter((v) => LEVEL_SET.has(v));
			const levels = accepted.length > 0 ? THINKING_LEVELS.filter((l) => accepted.includes(l)) : [...TOGGLE_FALLBACK];
			const efforts = { off: null };
			for (const level of levels) efforts[level] = level;
			return { value: efforts, levels };
		}

		function locateDeclared(profile, modelId) {
			const list = Array.isArray(profile?.models) ? profile.models : null;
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
			const overrides = profile?.modelOverrides;
			if (overrides && Object.prototype.hasOwnProperty.call(overrides, modelId)) {
				return { kind: 'override', value: overrides[modelId]?.reasoningEfforts, entry: overrides[modelId] };
			}
			return { kind: 'inherit', value: undefined };
		}

		function canonicalValue(v) {
			if (v === null || v === undefined || typeof v !== 'object') return JSON.stringify(v ?? null);
			const out = {};
			for (const key of Object.keys(v).sort()) out[key] = v[key];
			return JSON.stringify(out);
		}

		function sameValue(a, b) {
			return canonicalValue(a) === canonicalValue(b);
		}

		// Allowed reasoningEfforts keys for a route profile path, read from the schema like the built-in Models page does.
		function allowedLevelsOf(schema, nsView, levelsPath) {
			if (!schema || !nsView) return null;
			try {
				const rehydrated = schema.rehydrate(nsView.schema);
				const node = schema.nodeAtPath(rehydrated, levelsPath);
				const dict = (node?.list ?? []).find((branch) => branch.type === 'dict');
				const values = (dict?.sKey?.list ?? []).map((entry) => entry.value).filter((v) => typeof v === 'string');
				return values;
			} catch {
				return null;
			}
		}

		function catalogLevelIds(model) {
			const efforts = model?.reasoning?.efforts;
			return Array.isArray(efforts) ? efforts.map((e) => String(e?.id || '')).filter((id) => LEVEL_SET.has(id)) : [];
		}

		function rowStateOf(loc, match, suggestion, model) {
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

		function buildRows(catalog, resolveRoute, index, declaredMissNote) {
			const routes = [];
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
					const currentInput = Array.isArray(loc.entry?.input) ? [...loc.entry.input] : null;
					const devInput = match?.entry?.input || null;
					// Vision matching only adds image support; it never narrows a working declaration.
					const inputSuggestion = devInput && devInput.includes('image') && currentInput !== null && !currentInput.includes('image')
						? (currentInput.includes('text') ? [...currentInput, 'image'] : ['text', 'image'])
						: null;
					const routeUnsupported = unsupported || (loc.kind === 'declared' ? declaredMissNote : null);
					let state = routeUnsupported ? 'unsupported' : rowStateOf(loc, match, suggestion, model);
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

		function buildOps(profile, basePath, modelId, loc, suggestion, inputSuggestion) {
			if (loc.kind === 'models') {
				const list = (profile.models || []).map((m, i) => (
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
			if (Array.isArray(profile?.models) && profile.models.length > 0) {
				// Declared route: pi-ai refuses modelOverrides beside a models list.
				return null;
			}
			const ops = [];
			if (suggestion) ops.push({ op: 'set', path: [...basePath, 'modelOverrides', modelId, 'reasoningEfforts'], value: suggestion.value });
			if (inputSuggestion) ops.push({ op: 'set', path: [...basePath, 'modelOverrides', modelId, 'input'], value: inputSuggestion });
			return ops.length > 0 ? ops : null;
		}

		function fmt(t, key, vars) {
			return t(key).replace(/\{(\w+)\}/g, (m, name) => (vars && vars[name] !== undefined ? String(vars[name]) : m));
		}

		function Chips({ items }) {
			return h('span', { className: 'reChips' }, items.map((item, i) => (
				h('span', { key: `${item}:${i}`, className: 'reChip' }, item)
			)));
		}

		function currentChips(t, row, model) {
			const value = row.loc.value;
			if (value === false) return { tag: t('declaredOff'), chips: [] };
			if (value !== undefined) {
				const entries = Object.entries(value).filter(([, wire]) => wire !== null && wire !== undefined);
				const chips = entries.map(([level, wire]) => (level === wire ? level : `${level}:${wire}`));
				const off = Object.prototype.hasOwnProperty.call(value, 'off') && value.off === null ? [t('offNative')] : [];
				return { tag: t('declared'), chips: [...off, ...chips] };
			}
			if (!model?.reasoning) return { tag: t('noReasoning'), chips: [] };
			return { tag: t('inherited'), chips: catalogLevelIds(model) };
		}

		function NavIcon({ size }) {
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

		function ModelRow({ t, row, model, busy, writable, onApply, rowError }) {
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

		function Section({ t, store }) {
			const [snap, setSnap] = React.useState(() => store.get());
			React.useEffect(() => store.subscribe(setSnap), [store]);
			React.useEffect(() => { store.loadOnce(); }, [store]);
			const routes = snap.routes || [];
			const differsTotal = routes.reduce((n, route) => n + route.matchable, 0);
			const writable = snap.writable;
			return h('div', { className: 'reSection' },
				h('div', { className: 'reTitle' }, t('title')),
				h('div', { className: 'reIntro' }, t('intro')),
				snap.error ? h('div', { className: 'reError', role: 'alert' }, `${t('loadFailed')} ${snap.error}`) : null,
				snap.devError ? h('div', { className: 'reError', role: 'alert' },
					`${t('devFailed')} ${snap.devError} `,
					h('button', { className: 'reButton', onClick: () => store.reloadDev() }, t('devRetry')),
				) : null,
				h('div', { className: 'reToolbar' },
					h('button', {
						className: 'reButton reButtonPrimary',
						disabled: !writable || snap.busy || snap.phase !== 'ready' || differsTotal === 0,
						onClick: () => store.applyAll(),
					}, snap.busy ? t('applying') : t('applyAll')),
					h('button', { className: 'reButton', disabled: snap.busy, onClick: () => store.reloadAll(true) }, t('refresh')),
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
							onClick: () => store.applyRoute(route.routeId),
						}, t('routeApply')),
					),
					route.models.map((row) => h(ModelRow, {
						key: row.modelId, t, row, model: row.catalogModel,
						busy: snap.busyRows.has(`${route.routeId}:${row.modelId}`),
						writable, onApply: (r) => store.applyOne(route.routeId, r),
						rowError: snap.rowErrors ? snap.rowErrors[`${route.routeId}:${row.modelId}`] : null,
					})),
				)),
				(snap.failures || []).length > 0 ? h('div', { className: 'reCard' },
					h('div', { className: 'reModelName' }, t('failures')),
					snap.failures.map((f) => h('div', { className: 'reNote', key: f.id }, `${f.name || f.id}: ${f.message}`)),
				) : null,
			);
		}

		function createSectionStore(ctx, t, getSchema) {
			let state = {
				phase: 'loading', started: false, error: null, devError: null, writeError: null, rowErrors: {},
				writable: true, routes: [], failures: [], index: null,
				busy: false, busyRows: new Set(), progress: null,
			};
			let viewsByNs = new Map();
			let addressByRoute = new Map();
			let catalog = null;
			const listeners = new Set();
			const publish = () => { for (const listener of listeners) listener(state); };
			const set = (patch) => { state = { ...state, ...patch }; publish(); };

			const addressOf = (routeId) => addressByRoute.get(routeId) || { ns: PI_AI_NS, path: ['providers', routeId] };
			const profileAt = (nsView, path) => path.reduce(
				(acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined),
				nsView?.value,
			);
			const resolveRoute = (routeId) => {
				const addr = addressOf(routeId);
				const nsView = viewsByNs.get(addr.ns);
				const schema = getSchema();
				const allowed = allowedLevelsOf(schema, nsView, [...addr.path, 'models', '0', 'reasoningEfforts']);
				let unsupported = null;
				if (!addressByRoute.has(routeId)) unsupported = t('unsupportedPluginRoute');
				else if (!nsView) unsupported = t('unsupportedNoNamespace');
				else if (allowed !== null && allowed.length === 0) unsupported = t('unsupportedNoSchema');
				else if (addr.declared && !Array.isArray(profileAt(nsView, addr.path)?.models)) {
					unsupported = t('declaredViewMissing');
				}
				return {
					profile: profileAt(nsView, addr.path) || null,
					allowed,
					unsupported,
				};
			};

			async function load() {
				set({ error: null });
				try {
					const [describeRes, catalogRes, dirRes] = await Promise.all([
						ctx.remote.settings.describe(),
						ctx.remote.models.catalog(),
						ctx.remote.llm.listConfigurableProviders(),
					]);
					if (!describeRes.ok) throw new Error(describeRes.error?.message || 'settings describe failed');
					if (!catalogRes.ok) throw new Error(catalogRes.error?.message || 'model catalog failed');
					const describe = describeRes.value;
					const nextCatalog = catalogRes.value;
					viewsByNs = new Map(describe.namespaces.map((ns) => [ns.ns, ns]));
					if (dirRes.ok) {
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
					let index = null;
					let devError = null;
					try {
						index = await fetchDevIndex();
					} catch (error) {
						devError = error?.message || String(error);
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
					set({ phase: 'ready', started: true, error: error?.message || String(error) });
				}
			}

			async function writeOne(routeId, row) {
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
				if (response.ok) {
					viewsByNs.set(addr.ns, response.value);
					return 'ok';
				}
				if (response.error?.code === 'settings/conflict') {
					await load();
					return 'conflict';
				}
				throw new Error(response.error?.message || 'settings write failed');
			}

			async function applyRows(rows) {
				const keyOf = (routeId, row) => `${routeId}:${row.modelId}`;
				const busyRows = new Set(state.busyRows);
				for (const { routeId, row } of rows) busyRows.add(keyOf(routeId, row));
				const rowErrors = { ...state.rowErrors };
				for (const { routeId, row } of rows) delete rowErrors[keyOf(routeId, row)];
				set({ busy: true, busyRows, progress: t('applying'), writeError: null, rowErrors });
				let done = 0;
				let failed = 0;
				let conflict = false;
				let lastError = null;
				for (const { routeId, row } of rows) {
					try {
						const outcome = await writeOne(routeId, row);
						if (outcome === 'ok') done += 1;
						else if (outcome === 'conflict') conflict = true;
						else {
							failed += 1;
							const message = typeof outcome === 'string' && outcome.startsWith('diag:') ? outcome : t('writeMissing');
							rowErrors[keyOf(routeId, row)] = message;
							lastError = lastError || message;
						}
					} catch (error) {
						failed += 1;
						const message = error?.message || String(error);
						rowErrors[keyOf(routeId, row)] = message;
						lastError = lastError || message;
					}
					busyRows.delete(keyOf(routeId, row));
					set({ busyRows: new Set(busyRows), progress: fmt(t, 'applyDone', { done, total: rows.length, failed }) });
				}
				if (done > 0) {
					try {
						const catalogRes = await ctx.remote.models.catalog();
						if (catalogRes.ok) catalog = catalogRes.value;
					} catch { /* keep the previous catalog for display */ }
				}
				set({
					busy: false,
					busyRows: new Set(),
					routes: buildRows(catalog, resolveRoute, state.index, t('unsupportedDeclaredMiss')),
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
					return () => listeners.delete(listener);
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
					const route = state.routes.find((r) => r.routeId === routeId);
					const rows = (route?.models || []).filter((row) => row.state === 'differs')
						.map((row) => ({ routeId, row }));
					return applyRows(rows);
				},
				applyAll() {
					const rows = [];
					for (const route of state.routes) {
						for (const row of route.models) {
							if (row.state === 'differs') rows.push({ routeId: route.routeId, row });
						}
					}
					return applyRows(rows);
				},
			};
		}

		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'capability-sync: copy');
			ctx.effect(() => {
				const tag = document.createElement('style');
				tag.dataset.plugin = 'dsh-capability-sync';
				tag.textContent = STYLE;
				document.head.append(tag);
				return () => tag.remove();
			}, 'capability-sync: style');
			const t = ctx.locale.bind(NS);
			// Resolve the schema service lazily: this module loads before settings mounts it.
			const getSchema = () => {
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

		// Pure helpers exported for offline tests; the DSH client module loader reads only apply/inject.
		return {
			inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.models', 'remote.llm', 'settingsSchema'],
			apply,
			helpers: {
				buildDevIndex, effortOptionsOf, providerCandidates, idCandidates,
				matchDevModel, suggestEfforts, locateDeclared, rowStateOf, buildRows, buildOps,
			},
		};
	},
});
