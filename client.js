"use strict";
(() => {
  // src/module.ts
  var NS = "settings.capabilitySync";
  var SECTION_ID = "capability-sync";
  var PI_AI_NS = "llm-pi-ai";
  var MODELS_DEV_URL = "https://models.dev/api.json";
  var THINKING_LEVELS = ["minimal", "low", "medium", "high", "xhigh", "max"];
  var LEVEL_SET = new Set(THINKING_LEVELS);
  var TOGGLE_FALLBACK = ["low", "medium", "high"];
  var zh = {
    nav: "\u80FD\u529B\u540C\u6B65",
    title: "\u80FD\u529B\u540C\u6B65\uFF08models.dev\uFF09",
    intro: "\u8BFB\u53D6\u5DF2\u914D\u7F6E\u7684\u6A21\u578B\uFF0C\u4E0E models.dev \u7684\u63A8\u7406\u6863\u4F4D\u4E0E\u56FE\u7247\u8F93\u5165\u58F0\u660E\u5BF9\u9F50\uFF0C\u53EF\u4E00\u952E\u5199\u5165 reasoningEfforts \u4E0E input\u3002",
    loading: "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u914D\u7F6E\u2026",
    loadFailed: "\u8BFB\u53D6\u6A21\u578B\u914D\u7F6E\u5931\u8D25\u3002",
    devLoading: "\u6B63\u5728\u62C9\u53D6 models.dev \u6570\u636E\u2026",
    devFailed: "\u62C9\u53D6 models.dev \u5931\u8D25\u3002",
    devRetry: "\u91CD\u8BD5",
    refresh: "\u5237\u65B0\u6570\u636E",
    matchedAll: "\u5168\u90E8\u6A21\u578B\u5DF2\u4E0E models.dev \u4E00\u81F4\u3002",
    applyAll: "\u4E00\u952E\u5339\u914D\u5168\u90E8",
    applying: "\u5199\u5165\u4E2D\u2026",
    applyDone: "\u5DF2\u5199\u5165 {done}/{total} \u9879\uFF0C\u5931\u8D25 {failed} \u9879\u3002",
    apply: "\u5E94\u7528",
    routeApply: "\u5339\u914D\u672C\u8DEF\u7531",
    current: "\u5F53\u524D",
    suggested: "\u5EFA\u8BAE",
    stateMatched: "\u4E00\u81F4",
    stateDiffers: "\u53EF\u5339\u914D",
    stateNoMatch: "\u672A\u6536\u5F55",
    inherited: "\u7EE7\u627F\u76EE\u5F55",
    declared: "\u5DF2\u58F0\u660E",
    declaredOff: "\u5DF2\u58F0\u660E\u5173\u95ED",
    offNative: "off \u539F\u751F",
    noReasoning: "\u65E0\u63A8\u7406",
    source: "\u6570\u636E\u6E90",
    provider: "models.dev \u5339\u914D",
    failures: "\u76EE\u5F55\u52A0\u8F7D\u5931\u8D25\u7684\u8DEF\u7531",
    notWritable: "\u5F53\u524D\u8BBE\u7F6E\u4E0D\u5141\u8BB8\u5199\u5165\u3002",
    writeConflict: "\u914D\u7F6E\u5DF2\u88AB\u5176\u4ED6\u7A97\u53E3\u4FEE\u6539\uFF0C\u5DF2\u91CD\u65B0\u8BFB\u53D6\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    input: "\u8F93\u5165",
    writeMissing: "\u8BE5\u8DEF\u7531\u6CA1\u6709\u53EF\u5199\u7684\u8BBE\u7F6E\u5730\u5740\u3002",
    stateUnsupported: "\u4E0D\u7ECF\u8BBE\u7F6E",
    unsupportedPluginRoute: "\u8BE5\u8DEF\u7531\u7531\u63D0\u4F9B\u65B9\u63D2\u4EF6\u7A0B\u5E8F\u5316\u58F0\u660E\uFF0C\u4E0D\u7ECF\u8FC7\u8BBE\u7F6E\u6587\u6863\uFF0C\u65E0\u6CD5\u5199\u63A8\u7406\u6863\u4F4D\u3002",
    unsupportedNoNamespace: "\u8BE5\u8DEF\u7531\u7684\u8BBE\u7F6E\u547D\u540D\u7A7A\u95F4\u672A\u52A0\u8F7D\u3002",
    unsupportedNoSchema: "\u8BE5\u8DEF\u7531\u7684\u914D\u7F6E\u8868\u5355\u4E0D\u542B\u63A8\u7406\u6863\u4F4D\u5B57\u6BB5\u3002",
    unsupportedDeclaredMiss: "\u8BE5\u6A21\u578B\u4E0D\u5728\u8FD0\u884C\u4E2D\u914D\u7F6E\u7684 models \u5217\u8868\u91CC\uFF08\u624B\u6539 patch \u540E\u9700\u91CD\u542F\u5BBF\u4E3B\u91CD\u8F7D\uFF09\uFF1B\u58F0\u660E\u5F0F\u8DEF\u7531\u4E0D\u63A5\u53D7 overrides\uFF0C\u65E0\u6CD5\u5199\u63A8\u7406\u6863\u4F4D\u3002",
    declaredMissEntry: "\u8BE5\u6A21\u578B\u4E0D\u5728\u8DEF\u7531\u5DF2\u58F0\u660E\u7684 models \u5217\u8868\u4E2D\uFF0C\u65E0\u6CD5\u5199\u5165\u3002",
    declaredViewMissing: "\u8BBE\u7F6E\u89C6\u56FE\u4E2D\u7F3A\u5C11\u8BE5\u8DEF\u7531\u7684 models \u5217\u8868\uFF1B\u82E5\u521A\u624B\u6539\u8FC7 patch\uFF0C\u8BF7\u91CD\u542F\u5BBF\u4E3B\u540E\u91CD\u8BD5\u3002",
    fetchedAt: "\u62C9\u53D6\u4E8E {value}"
  };
  var en = {
    nav: "Capability Sync",
    title: "Capability Sync (models.dev)",
    intro: "Align configured models with models.dev reasoning-effort and vision-input declarations, then write reasoningEfforts and input in one click.",
    loading: "Loading model configuration\u2026",
    loadFailed: "Failed to load model configuration.",
    devLoading: "Fetching models.dev\u2026",
    devFailed: "Failed to fetch models.dev.",
    devRetry: "Retry",
    refresh: "Refresh",
    matchedAll: "All models already match models.dev.",
    applyAll: "Match all",
    applying: "Writing\u2026",
    applyDone: "Wrote {done}/{total}, {failed} failed.",
    apply: "Apply",
    routeApply: "Match route",
    current: "Current",
    suggested: "Suggested",
    stateMatched: "Matched",
    stateDiffers: "Matchable",
    stateNoMatch: "Unlisted",
    inherited: "Inherited",
    declared: "Declared",
    declaredOff: "Declared off",
    offNative: "off native",
    noReasoning: "No reasoning",
    source: "Source",
    provider: "models.dev match",
    failures: "Routes whose catalog failed",
    notWritable: "Settings are read-only.",
    writeConflict: "Configuration changed elsewhere; reloaded, please retry.",
    input: "Input",
    writeMissing: "This route has no settings address to write.",
    stateUnsupported: "Not settings-backed",
    unsupportedPluginRoute: "This route is declared programmatically by its provider plugin and cannot receive reasoning efforts via settings.",
    unsupportedNoNamespace: "The owning settings namespace of this route is not loaded.",
    unsupportedNoSchema: "This route's settings form has no reasoning-effort field.",
    unsupportedDeclaredMiss: "This model is not in the live models list of its route (restart the host if you just edited the patch by hand); declared routes accept no overrides, so reasoning efforts cannot be written.",
    declaredMissEntry: "This model is not in the route's declared models list, so nothing can be written.",
    declaredViewMissing: "The settings view has no declared models list for this route; restart the host if you just edited the patch by hand.",
    fetchedAt: "Fetched {value}"
  };
  var DICTIONARIES = { zh, en };
  var STYLE = `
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
  function createModule(req) {
    const React = req("react");
    const h = React.createElement;
    let devCache = null;
    function effortOptionsOf(model) {
      const options = Array.isArray(model?.reasoning_options) ? model.reasoning_options : [];
      let values = null;
      let toggle = false;
      for (const option of options) {
        if (option?.type === "effort" && Array.isArray(option.values)) values = option.values.map(String);
        if (option?.type === "toggle") toggle = true;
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
          const rawInput = model?.modalities?.input;
          const devInput = Array.isArray(rawInput) ? rawInput.filter((item) => item === "text" || item === "image") : null;
          models[modelId] = {
            name: typeof model?.name === "string" ? model.name : modelId,
            reasoning: model?.reasoning === true,
            values,
            toggle,
            input: devInput && devInput.length > 0 ? devInput : null
          };
          byNorm[modelId.toLowerCase().replace(/\./g, "-")] = modelId;
        }
        byProvider[providerId] = { name: provider?.name || providerId, models, byNorm };
      }
      return { byProvider, fetchedAt: Date.now() };
    }
    async function fetchDevIndex() {
      if (devCache) return devCache;
      const res = await fetch(MODELS_DEV_URL, { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error(`models.dev HTTP ${res.status}`);
      devCache = buildDevIndex(await res.json());
      return devCache;
    }
    const PROVIDER_ALIASES = {
      zhipu: "zhipuai",
      zai: "zhipuai",
      bigmodel: "zhipuai",
      glm: "zhipuai",
      moonshot: "moonshotai",
      kimi: "moonshotai",
      gemini: "google",
      claude: "anthropic",
      gpt: "openai",
      oai: "openai",
      ds: "deepseek"
    };
    function providerCandidates(routeId, index) {
      const id = String(routeId || "").trim().toLowerCase();
      const out = [];
      const push = (v) => {
        if (v && index.byProvider[v] && !out.includes(v)) out.push(v);
      };
      push(id);
      if (PROVIDER_ALIASES[id]) push(PROVIDER_ALIASES[id]);
      for (const key of Object.keys(index.byProvider)) {
        if (Math.min(key.length, id.length) >= 4 && (id.includes(key) || key.includes(id))) push(key);
      }
      return out;
    }
    function idCandidates(rawId) {
      const lower = String(rawId || "").trim().toLowerCase();
      const base = lower.replace(/@[a-z0-9]+$/, "");
      const out = [];
      const push = (v) => {
        if (v && !out.includes(v)) out.push(v);
      };
      push(base);
      push(base.replace(/-\d{8}$/, ""));
      push(base.replace(/:free$/, ""));
      push(base.replace(/[-_]latest$/, ""));
      push(base.replace(/\./g, "-"));
      const slash = base.indexOf("/");
      if (slash >= 0) {
        const tail = base.slice(slash + 1);
        push(tail);
        push(tail.replace(/\./g, "-"));
      }
      return out;
    }
    const FAMILY_HINTS = [
      ["claude", "anthropic"],
      ["gemini", "google"],
      ["gpt-", "openai"],
      ["chatgpt", "openai"],
      ["grok", "xai"],
      ["glm", "zhipuai"],
      ["kimi", "moonshotai"],
      ["deepseek", "deepseek"],
      ["qwen", "alibaba"],
      ["mistral", "mistral"]
    ];
    function familyHintOf(modelId) {
      const id = String(modelId || "").toLowerCase();
      for (const [prefix, provider] of FAMILY_HINTS) {
        if (id.includes(prefix)) return provider;
      }
      return null;
    }
    function lookupCandidate(provider, candidate) {
      if (provider.models[candidate]) return candidate;
      const real = provider.byNorm[candidate];
      return real && provider.models[real] ? real : null;
    }
    function matchDevModel(routeId, modelId, index) {
      if (!index) return null;
      const candidates = idCandidates(modelId);
      for (const providerId of providerCandidates(routeId, index)) {
        const provider = index.byProvider[providerId];
        for (const candidate of candidates) {
          const real = lookupCandidate(provider, candidate);
          if (real) return { providerId, modelId: real, entry: provider.models[real] };
        }
      }
      const hits = [];
      for (const providerId of Object.keys(index.byProvider)) {
        const provider = index.byProvider[providerId];
        for (const candidate of candidates) {
          const real = lookupCandidate(provider, candidate);
          if (real) {
            hits.push({ providerId, modelId: real, entry: provider.models[real] });
            break;
          }
        }
      }
      if (hits.length === 0) return null;
      const id = String(routeId || "").toLowerCase();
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
        if (index >= 0) return { kind: "models", index, value: list[index]?.reasoningEfforts, entry: list[index] };
        return { kind: "declared", value: void 0 };
      }
      const overrides = profile?.modelOverrides;
      if (overrides && Object.prototype.hasOwnProperty.call(overrides, modelId)) {
        return { kind: "override", value: overrides[modelId]?.reasoningEfforts, entry: overrides[modelId] };
      }
      return { kind: "inherit", value: void 0 };
    }
    function canonicalValue(v) {
      if (v === null || v === void 0 || typeof v !== "object") return JSON.stringify(v ?? null);
      const out = {};
      for (const key of Object.keys(v).sort()) out[key] = v[key];
      return JSON.stringify(out);
    }
    function sameValue(a, b) {
      return canonicalValue(a) === canonicalValue(b);
    }
    function allowedLevelsOf(schema, nsView, levelsPath) {
      if (!schema || !nsView) return null;
      try {
        const service = schema;
        const rehydrated = service.rehydrate(nsView.schema);
        const node = service.nodeAtPath(rehydrated, levelsPath);
        const dict = (node?.list ?? []).find((branch) => branch.type === "dict");
        const values = (dict?.sKey?.list ?? []).map((entry) => entry.value).filter((v) => typeof v === "string");
        return values;
      } catch {
        return null;
      }
    }
    function catalogLevelIds(model) {
      const efforts = model?.reasoning?.efforts;
      return Array.isArray(efforts) ? efforts.map((e) => String(e?.id || "")).filter((id) => LEVEL_SET.has(id)) : [];
    }
    function rowStateOf(loc, match, suggestion, model) {
      if (!match || !suggestion) return "no-match";
      if (suggestion.value === false) {
        const effectiveOff = !model?.reasoning || loc.value === false;
        return effectiveOff ? "matched" : "differs";
      }
      if (loc.value !== void 0) return sameValue(loc.value, suggestion.value) ? "matched" : "differs";
      const current = catalogLevelIds(model);
      const same = current.length === suggestion.levels.length && suggestion.levels.every((l) => current.includes(l));
      return same ? "matched" : "differs";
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
            suggestion = levels.length > 0 ? { value: Object.assign({ off: null }, ...levels.map((l) => ({ [l]: l }))), levels } : null;
          }
          const currentInput = Array.isArray(loc.entry?.input) ? loc.entry.input.filter((item) => typeof item === "string") : null;
          const devInput = match?.entry?.input || null;
          const inputSuggestion = devInput && devInput.includes("image") && currentInput !== null && !currentInput.includes("image") ? currentInput.includes("text") ? [...currentInput, "image"] : ["text", "image"] : null;
          const routeUnsupported = unsupported || (loc.kind === "declared" ? declaredMissNote : null);
          let state = routeUnsupported ? "unsupported" : rowStateOf(loc, match, suggestion, model);
          if (state === "matched" && inputSuggestion) state = "differs";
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
            state
          };
        });
        routes.push({
          routeId: group.id,
          routeName: group.name || group.id,
          models,
          matchable: models.filter((m) => m.state === "differs").length
        });
      }
      return routes;
    }
    function buildOps(profile, basePath, modelId, loc, suggestion, inputSuggestion) {
      if (loc.kind === "models") {
        const list = (profile?.models || []).map((m, i) => i === loc.index ? {
          ...m,
          ...suggestion ? { reasoningEfforts: suggestion.value } : {},
          ...inputSuggestion ? { input: inputSuggestion } : {}
        } : m);
        return [{ op: "set", path: [...basePath, "models"], value: list }];
      }
      if (Array.isArray(profile?.models) && profile.models.length > 0) {
        return null;
      }
      const ops = [];
      if (suggestion) ops.push({ op: "set", path: [...basePath, "modelOverrides", modelId, "reasoningEfforts"], value: suggestion.value });
      if (inputSuggestion) ops.push({ op: "set", path: [...basePath, "modelOverrides", modelId, "input"], value: inputSuggestion });
      return ops.length > 0 ? ops : null;
    }
    function fmt(t, key, vars) {
      return t(key).replace(/\{(\w+)\}/g, (m, name) => vars && vars[name] !== void 0 ? String(vars[name]) : m);
    }
    function Chips({ items }) {
      return h("span", { className: "reChips" }, items.map((item, i) => h("span", { key: `${item}:${i}`, className: "reChip" }, item)));
    }
    function currentChips(t, row, model) {
      const value = row.loc.value;
      if (value === false) return { tag: t("declaredOff"), chips: [] };
      if (value !== void 0 && value !== null && typeof value === "object") {
        const entries = Object.entries(value).filter(([, wire]) => wire !== null && wire !== void 0);
        const chips = entries.map(([level, wire]) => level === wire ? level : `${level}:${wire}`);
        const off = Object.prototype.hasOwnProperty.call(value, "off") && value.off === null ? [t("offNative")] : [];
        return { tag: t("declared"), chips: [...off, ...chips] };
      }
      if (!model?.reasoning) return { tag: t("noReasoning"), chips: [] };
      return { tag: t("inherited"), chips: catalogLevelIds(model) };
    }
    function NavIcon({ size }) {
      const s = size || 16;
      return h(
        "svg",
        { width: s, height: s, viewBox: "0 0 16 16", "aria-hidden": true },
        h(
          "g",
          { stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" },
          h("line", { x1: 2, y1: 4, x2: 7, y2: 4 }),
          h("line", { x1: 9.5, y1: 4, x2: 14, y2: 4, opacity: 0.45 }),
          h("line", { x1: 2, y1: 8, x2: 10, y2: 8 }),
          h("line", { x1: 12, y1: 8, x2: 14, y2: 8, opacity: 0.45 }),
          h("line", { x1: 2, y1: 12, x2: 5, y2: 12 }),
          h("line", { x1: 7, y1: 12, x2: 14, y2: 12, opacity: 0.45 })
        )
      );
    }
    function ModelRow({ t, row, model, busy, writable, onApply, rowError }) {
      const current = currentChips(t, row, model);
      const suggestedChips = row.suggestion ? row.suggestion.value === false ? [t("declaredOff")] : [t("offNative"), ...row.suggestion.levels] : [];
      const stateClass = row.state === "matched" ? "reBadge reMatch" : row.state === "differs" ? "reBadge reDiffers" : "reBadge reNoMatch";
      const stateText = row.state === "matched" ? t("stateMatched") : row.state === "differs" ? t("stateDiffers") : row.state === "unsupported" ? t("stateUnsupported") : t("stateNoMatch");
      const canApply = writable && row.state === "differs" && !!(row.suggestion || row.inputSuggestion);
      const showInput = row.currentInput !== null || !!row.inputSuggestion;
      return h(
        "div",
        { className: "reModel" },
        h(
          "div",
          { className: "reModelMain" },
          h("span", { className: "reModelName" }, row.modelName),
          h("span", { className: "reModelId" }, row.modelId),
          h("span", { className: stateClass }, stateText),
          row.match ? h("span", { className: "reNote" }, `${t("provider")}: ${row.match.providerId}/${row.match.modelId}`) : null
        ),
        row.unsupported ? h("div", { className: "reNote" }, row.unsupported) : null,
        showInput ? h(
          "div",
          { className: "reRow" },
          h("span", { className: "reNote" }, `${t("input")}${row.currentInput ? "" : " \xB7 ?"}`),
          h(Chips, { items: row.currentInput && row.currentInput.length > 0 ? row.currentInput : ["\u2014"] }),
          row.inputSuggestion ? h("span", { className: "reArrow" }, "\u2192") : null,
          row.inputSuggestion ? h(Chips, { items: row.inputSuggestion }) : null
        ) : null,
        h(
          "div",
          { className: "reRow" },
          h("span", { className: "reNote" }, `${t("current")}${current.tag ? ` \xB7 ${current.tag}` : ""}`),
          h(Chips, { items: current.chips.length > 0 ? current.chips : [current.tag || "\u2014"] }),
          canApply && row.suggestion ? h("span", { className: "reArrow" }, "\u2192") : null,
          canApply && row.suggestion ? h("span", { className: "reNote" }, t("suggested")) : null,
          canApply && row.suggestion ? h(Chips, { items: suggestedChips }) : null,
          h("span", { style: { flex: "1 1 auto" } }),
          h("button", {
            className: "reButton reButtonPrimary",
            disabled: !canApply || busy,
            onClick: () => onApply(row)
          }, busy ? t("applying") : t("apply"))
        ),
        rowError ? h("div", { className: "reError" }, rowError) : null
      );
    }
    function Section({ t, store }) {
      const [snap, setSnap] = React.useState(() => store.get());
      React.useEffect(() => store.subscribe(setSnap), [store]);
      React.useEffect(() => {
        void store.loadOnce();
      }, [store]);
      const routes = snap.routes || [];
      const differsTotal = routes.reduce((n, route) => n + route.matchable, 0);
      const writable = snap.writable;
      return h(
        "div",
        { className: "reSection" },
        h("div", { className: "reTitle" }, t("title")),
        h("div", { className: "reIntro" }, t("intro")),
        snap.error ? h("div", { className: "reError", role: "alert" }, `${t("loadFailed")} ${snap.error}`) : null,
        snap.devError ? h(
          "div",
          { className: "reError", role: "alert" },
          `${t("devFailed")} ${snap.devError} `,
          h("button", { className: "reButton", onClick: () => {
            void store.reloadDev();
          } }, t("devRetry"))
        ) : null,
        h(
          "div",
          { className: "reToolbar" },
          h("button", {
            className: "reButton reButtonPrimary",
            disabled: !writable || snap.busy || snap.phase !== "ready" || differsTotal === 0,
            onClick: () => {
              void store.applyAll();
            }
          }, snap.busy ? t("applying") : t("applyAll")),
          h("button", { className: "reButton", disabled: snap.busy, onClick: () => {
            void store.reloadAll(true);
          } }, t("refresh")),
          snap.index ? h("span", { className: "reNote" }, `${t("source")}: models.dev \xB7 ${fmt(t, "fetchedAt", { value: new Date(snap.index.fetchedAt).toLocaleString() })}`) : h("span", { className: "reNote" }, t("devLoading")),
          snap.progress ? h("span", { className: "reNote" }, snap.progress) : null,
          !writable ? h("span", { className: "reBadge reNoMatch" }, t("notWritable")) : null
        ),
        snap.writeError ? h("div", { className: "reError", role: "alert" }, snap.writeError) : null,
        snap.phase === "loading" ? h("div", { className: "reNote" }, t("loading")) : null,
        snap.phase === "ready" && differsTotal === 0 && !snap.error && !snap.devError ? h("div", { className: "reNote" }, t("matchedAll")) : null,
        routes.map((route) => h(
          "div",
          { className: "reCard", key: route.routeId },
          h(
            "div",
            { className: "reRouteHead" },
            h("span", { className: "reModelName" }, route.routeName),
            h("span", { className: "reRouteId" }, route.routeId),
            h("span", { style: { flex: "1 1 auto" } }),
            h("button", {
              className: "reButton",
              disabled: !writable || snap.busy || route.matchable === 0,
              onClick: () => {
                void store.applyRoute(route.routeId);
              }
            }, t("routeApply"))
          ),
          route.models.map((row) => h(ModelRow, {
            key: row.modelId,
            t,
            row,
            model: row.catalogModel,
            busy: snap.busyRows.has(`${route.routeId}:${row.modelId}`),
            writable,
            onApply: (next) => {
              void store.applyOne(route.routeId, next);
            },
            rowError: snap.rowErrors[`${route.routeId}:${row.modelId}`] ?? null
          }))
        )),
        snap.failures.length > 0 ? h(
          "div",
          { className: "reCard" },
          h("div", { className: "reModelName" }, t("failures")),
          snap.failures.map((failure) => h("div", { className: "reNote", key: failure.id }, `${failure.name || failure.id}: ${failure.message}`))
        ) : null
      );
    }
    function messageOf(error) {
      return error instanceof Error ? error.message : String(error);
    }
    function createSectionStore(ctx, t, getSchema) {
      let state = {
        phase: "loading",
        started: false,
        error: null,
        devError: null,
        writeError: null,
        rowErrors: {},
        writable: true,
        routes: [],
        failures: [],
        index: null,
        busy: false,
        busyRows: /* @__PURE__ */ new Set(),
        progress: null
      };
      let viewsByNs = /* @__PURE__ */ new Map();
      let addressByRoute = /* @__PURE__ */ new Map();
      let catalog = null;
      const listeners = /* @__PURE__ */ new Set();
      const publish = () => {
        for (const listener of listeners) listener(state);
      };
      const set = (patch) => {
        state = { ...state, ...patch };
        publish();
      };
      const addressOf = (routeId) => addressByRoute.get(routeId) || { ns: PI_AI_NS, path: ["providers", routeId], declared: false };
      const profileAt = (nsView, path) => {
        const node = path.reduce((acc, key) => acc && typeof acc === "object" ? acc[key] : void 0, nsView?.value);
        return node && typeof node === "object" ? node : void 0;
      };
      const resolveRoute = (routeId) => {
        const addr = addressOf(routeId);
        const nsView = viewsByNs.get(addr.ns);
        const schema = getSchema();
        const allowed = allowedLevelsOf(schema, nsView, [...addr.path, "models", "0", "reasoningEfforts"]);
        let unsupported = null;
        if (!addressByRoute.has(routeId)) unsupported = t("unsupportedPluginRoute");
        else if (!nsView) unsupported = t("unsupportedNoNamespace");
        else if (allowed !== null && allowed.length === 0) unsupported = t("unsupportedNoSchema");
        else if (addr.declared && !Array.isArray(profileAt(nsView, addr.path)?.models)) unsupported = t("declaredViewMissing");
        return { profile: profileAt(nsView, addr.path) || null, allowed, unsupported };
      };
      async function load() {
        set({ error: null });
        try {
          const [describeRes, catalogRes, dirRes] = await Promise.all([
            ctx.remote.settings.describe(),
            ctx.remote.models.catalog(),
            ctx.remote.llm.listConfigurableProviders()
          ]);
          if (!describeRes.ok || !describeRes.value) throw new Error(describeRes.error?.message || "settings describe failed");
          if (!catalogRes.ok || !catalogRes.value) throw new Error(catalogRes.error?.message || "model catalog failed");
          const describe = describeRes.value;
          const nextCatalog = catalogRes.value;
          viewsByNs = new Map(describe.namespaces.map((ns) => [ns.ns, ns]));
          if (dirRes.ok && dirRes.value) {
            addressByRoute = /* @__PURE__ */ new Map();
            for (const entry of dirRes.value) {
              if (entry?.provider) {
                addressByRoute.set(entry.provider, {
                  ns: entry.settingsNs,
                  path: [...entry.settingsPath || []],
                  declared: entry.declared === true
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
            devError = messageOf(error);
          }
          set({
            phase: "ready",
            started: true,
            writable: describe.writable !== false && viewsByNs.size > 0,
            routes: buildRows(nextCatalog, resolveRoute, index, t("unsupportedDeclaredMiss")),
            failures: nextCatalog.failures || [],
            index,
            devError
          });
        } catch (error) {
          set({ phase: "ready", started: true, error: messageOf(error) });
        }
      }
      async function writeOne(routeId, row) {
        const suggestion = row.suggestion;
        if (!suggestion && !row.inputSuggestion) return "missing";
        const addr = addressOf(routeId);
        const nsView = viewsByNs.get(addr.ns);
        if (!nsView) return "missing";
        const profile = profileAt(nsView, addr.path) || null;
        const loc = locateDeclared(profile, row.modelId);
        const ops = buildOps(profile, addr.path, row.modelId, loc, suggestion, row.inputSuggestion);
        if (!ops) return t("declaredMissEntry");
        if (ops[0].path.includes("modelOverrides") && addr.declared) return t("declaredViewMissing");
        const response = await ctx.remote.settings.mutate(addr.ns, ops, nsView.revision);
        if (response.ok && response.value) {
          viewsByNs.set(addr.ns, response.value);
          return "ok";
        }
        if (response.error?.code === "settings/conflict") {
          await load();
          return "conflict";
        }
        throw new Error(response.error?.message || "settings write failed");
      }
      async function applyRows(rows) {
        const keyOf = (routeId, row) => `${routeId}:${row.modelId}`;
        const busyRows = new Set(state.busyRows);
        for (const { routeId, row } of rows) busyRows.add(keyOf(routeId, row));
        const rowErrors = { ...state.rowErrors };
        for (const { routeId, row } of rows) delete rowErrors[keyOf(routeId, row)];
        set({ busy: true, busyRows, progress: t("applying"), writeError: null, rowErrors });
        let done = 0;
        let failed = 0;
        let conflict = false;
        let lastError = null;
        for (const { routeId, row } of rows) {
          try {
            const outcome = await writeOne(routeId, row);
            if (outcome === "ok") done += 1;
            else if (outcome === "conflict") conflict = true;
            else {
              failed += 1;
              const message = outcome === "missing" ? t("writeMissing") : outcome;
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
          set({ busyRows: new Set(busyRows), progress: fmt(t, "applyDone", { done, total: rows.length, failed }) });
        }
        if (done > 0) {
          try {
            const catalogRes = await ctx.remote.models.catalog();
            if (catalogRes.ok && catalogRes.value) catalog = catalogRes.value;
          } catch {
          }
        }
        set({
          busy: false,
          busyRows: /* @__PURE__ */ new Set(),
          routes: buildRows(catalog ?? void 0, resolveRoute, state.index, t("unsupportedDeclaredMiss")),
          rowErrors,
          writeError: failed > 0 && lastError ? lastError : null,
          progress: conflict ? t("writeConflict") : fmt(t, "applyDone", { done, total: rows.length, failed })
        });
      }
      return {
        get: () => state,
        subscribe(listener) {
          listeners.add(listener);
          listener(state);
          return () => {
            listeners.delete(listener);
          };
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
          const rows = (route?.models || []).filter((row) => row.state === "differs").map((row) => ({ routeId, row }));
          return applyRows(rows);
        },
        applyAll() {
          const rows = [];
          for (const route of state.routes) {
            for (const row of route.models) {
              if (row.state === "differs") rows.push({ routeId: route.routeId, row });
            }
          }
          return applyRows(rows);
        }
      };
    }
    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), "capability-sync: copy");
      ctx.effect(() => {
        const tag = document.createElement("style");
        tag.dataset.plugin = "dsh-capability-sync";
        tag.textContent = STYLE;
        document.head.append(tag);
        return () => tag.remove();
      }, "capability-sync: style");
      const t = ctx.locale.bind(NS);
      const getSchema = () => {
        try {
          return ctx.get("settingsSchema");
        } catch {
          return null;
        }
      };
      const store = createSectionStore(ctx, t, getSchema);
      ctx.slots.inject(
        "settings.section",
        () => ctx.slots.register(
          {
            name: "settings.section",
            id: SECTION_ID,
            order: 11,
            label: () => t("nav"),
            locale: NS,
            inject: () => ({ t, store })
          },
          Section
        )
      );
      ctx.slots.inject(
        "settings.section.icon",
        () => ctx.slots.register({ name: "settings.section.icon", id: SECTION_ID }, NavIcon)
      );
    }
    return {
      inject: ["slots", "locale", "remote", "remote.settings", "remote.models", "remote.llm", "settingsSchema"],
      apply,
      helpers: {
        buildDevIndex,
        effortOptionsOf,
        providerCandidates,
        idCandidates,
        matchDevModel,
        suggestEfforts,
        locateDeclared,
        rowStateOf,
        buildRows,
        buildOps
      }
    };
  }

  // src/boot.ts
  window.__ModuleLoader__.load({
    id: "dsh-capability-sync",
    factory(req) {
      return createModule(req);
    }
  });
})();
