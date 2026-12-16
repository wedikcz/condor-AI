import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Play,
  RotateCcw,
} from 'lucide-react';
import { FASTAPI_ENDPOINTS } from '../data/manusEngineData';
import type { FastApiEndpointSpec } from '../data/manusEngineTypes';
import {
  executeFastApiPlayground,
  generateCurlCommand,
  validateJsonAgainstRules,
  type SimulatedApiResponse,
} from '../data/condorLogic';

interface ApiPlaygroundViewProps {
  initialEndpointId?: string;
}

const BASE_ENVIRONMENTS = [
  { label: 'Local FastAPI', url: 'http://localhost:8000' },
  { label: 'Production Gateway', url: 'https://api.condornexus.ai' },
];

export function ApiPlaygroundView({ initialEndpointId }: ApiPlaygroundViewProps) {
  const initialEp =
    FASTAPI_ENDPOINTS.find((ep) => ep.id === initialEndpointId) ?? FASTAPI_ENDPOINTS[0];

  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(initialEp.id);
  const [baseUrl, setBaseUrl] = useState<string>(BASE_ENVIRONMENTS[1].url);
  const [authToken, setAuthToken] = useState<string>('mac_jit_90s_exec_scope_v2');
  const [pathParams, setPathParams] = useState<Record<string, string>>({
    ...initialEp.pathParamDefaults,
  });
  const [requestBody, setRequestBody] = useState<string>(initialEp.sampleRequestBody);
  const [apiResponse, setApiResponse] = useState<SimulatedApiResponse | null>(null);
  const [customResponseText, setCustomResponseText] = useState<string>(
    JSON.stringify(initialEp.sampleSuccessResponse, null, 2)
  );
  const [customValidationMode, setCustomValidationMode] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);

  const activeEndpoint: FastApiEndpointSpec =
    FASTAPI_ENDPOINTS.find((ep) => ep.id === selectedEndpointId) ?? FASTAPI_ENDPOINTS[0];

  useEffect(() => {
    if (initialEndpointId) {
      const target = FASTAPI_ENDPOINTS.find((ep) => ep.id === initialEndpointId);
      if (target) {
        setSelectedEndpointId(target.id);
        setPathParams({ ...target.pathParamDefaults });
        setRequestBody(target.sampleRequestBody);
        setCustomResponseText(JSON.stringify(target.sampleSuccessResponse, null, 2));
        setApiResponse(null);
      }
    }
  }, [initialEndpointId]);

  const handleSelectEndpoint = (ep: FastApiEndpointSpec) => {
    setSelectedEndpointId(ep.id);
    setPathParams({ ...ep.pathParamDefaults });
    setRequestBody(ep.sampleRequestBody);
    setCustomResponseText(JSON.stringify(ep.sampleSuccessResponse, null, 2));
    setApiResponse(null);
    setCustomValidationMode(false);
  };

  const liveCurl = generateCurlCommand({
    baseUrl,
    method: activeEndpoint.method,
    pathTemplate: activeEndpoint.path,
    pathParams,
    authToken,
    requestBody,
  });

  const liveRequestValidation = validateJsonAgainstRules(
    requestBody,
    activeEndpoint.requestRules
  );

  const activeResponseValidation = customValidationMode
    ? validateJsonAgainstRules(customResponseText, activeEndpoint.responseRules)
    : apiResponse?.responseValidation ??
      validateJsonAgainstRules(
        JSON.stringify(activeEndpoint.sampleSuccessResponse, null, 2),
        activeEndpoint.responseRules
      );

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(liveCurl);
    } catch {
      // Clipboard fallback when headless restrictions apply
    }
    setCopiedCurl(true);
    window.setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleFormatRequestJson = () => {
    try {
      const parsed = JSON.parse(requestBody);
      setRequestBody(JSON.stringify(parsed, null, 2));
    } catch {
      // Preserve invalid input so user can inspect JSON syntax error directly
    }
  };

  const handleSendRequest = () => {
    const result = executeFastApiPlayground(
      activeEndpoint,
      baseUrl,
      pathParams,
      requestBody
    );
    setApiResponse(result);
    setCustomResponseText(result.responseBodyJson);
    setCustomValidationMode(false);
  };

  const pathParamKeys = Object.keys(activeEndpoint.pathParamDefaults);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <header className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
          <span className="text-blue-700 font-semibold">FastAPI Testing Playground</span>
          <span aria-hidden="true">·</span>
          <span>Live cURL Code Generation</span>
          <span aria-hidden="true">·</span>
          <span>Pydantic v2 Request &amp; JSON Response Validation</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Interactive FastAPI Execution &amp; Contract Validator
        </h1>
        <p className="text-sm text-slate-600 max-w-4xl leading-relaxed">
          Select any autonomous execution kernel endpoint, modify path parameters or JSON payloads,
          inspect real-time shell-escaped cURL commands, execute simulated FastAPI requests, and
          verify JSON responses field-by-field against strict OpenAPI response schemas.
        </p>
      </header>

      {/* Main Split Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Endpoint Catalog */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-4 space-y-3">
          <div className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider px-1">
            FastAPI Endpoints ({FASTAPI_ENDPOINTS.length})
          </div>

          <div className="space-y-1.5" role="tablist" aria-label="FastAPI endpoint list">
            {FASTAPI_ENDPOINTS.map((ep) => {
              const isSelected = ep.id === activeEndpoint.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectEndpoint(ep)}
                  className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-[#fbfbfc] text-slate-800 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className={isSelected ? 'text-blue-300 font-semibold' : 'text-blue-700 font-semibold'}>
                      {ep.method}
                    </span>
                    <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                      {ep.authScope}
                    </span>
                  </div>
                  <div className="text-xs font-mono font-medium mt-1 break-all">{ep.path}</div>
                  <div className={`text-xs mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                    {ep.summary}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Workspace: Request Builder, cURL Generator & Response Validator */}
        <div className="lg:col-span-8 space-y-6">
          {/* Request Config & JSON Body Card */}
          <section aria-label="Request builder" className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  {activeEndpoint.lifecycleStage}
                </div>
                <h2 className="text-lg font-semibold font-mono text-slate-900 mt-0.5">
                  {activeEndpoint.method} {activeEndpoint.path}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleSendRequest}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send Request</span>
              </button>
            </div>

            {/* Environment & Bearer Token */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <span className="font-medium text-slate-700 block">Target Base URL</span>
                <div className="flex gap-1.5">
                  {BASE_ENVIRONMENTS.map((env) => (
                    <button
                      key={env.url}
                      type="button"
                      onClick={() => setBaseUrl(env.url)}
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        baseUrl === env.url
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-[#fbfbfc] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {env.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="playground-auth-token" className="font-medium text-slate-700 block">
                  Capability Bearer Token
                </label>
                <input
                  id="playground-auth-token"
                  type="text"
                  value={authToken}
                  onChange={(e) => setAuthToken(e.target.value)}
                  className="w-full px-3 py-1.5 font-mono text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Dynamic Path Params */}
            {pathParamKeys.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {pathParamKeys.map((key) => (
                  <div key={key} className="space-y-1">
                    <label
                      htmlFor={`path-param-${key}`}
                      className="text-xs font-mono font-medium text-slate-700 block"
                    >
                      Path Parameter: &#123;{key}&#125;
                    </label>
                    <input
                      id={`path-param-${key}`}
                      type="text"
                      value={pathParams[key] ?? ''}
                      onChange={(e) =>
                        setPathParams((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full px-3 py-1.5 font-mono text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* JSON Request Body Editor */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="playground-request-body" className="text-xs font-medium text-slate-700">
                  JSON Request Payload{' '}
                  <span
                    className={`font-mono ml-2 ${
                      liveRequestValidation.isValid ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    ({liveRequestValidation.isValid
                      ? 'Validates Pydantic Contract'
                      : liveRequestValidation.parseError
                      ? 'JSON Syntax Error'
                      : `${liveRequestValidation.passedCount}/${liveRequestValidation.totalRules} Fields Valid`})
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleFormatRequestJson}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    Format JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestBody(activeEndpoint.sampleRequestBody)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    Load Valid Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestBody(activeEndpoint.invalidRequestBody)}
                    className="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded cursor-pointer"
                  >
                    Inject Invalid Payload
                  </button>
                </div>
              </div>

              <textarea
                id="playground-request-body"
                rows={7}
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                spellCheck={false}
                className="w-full p-3 font-mono text-xs bg-slate-950 text-slate-100 border border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </section>

          {/* Live cURL Code Generator */}
          <section aria-label="Live cURL generator" className="bg-slate-950 text-slate-200 rounded-lg border border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs font-mono">
              <span className="font-semibold text-slate-300">
                Live Generated cURL Command
              </span>
              <button
                type="button"
                onClick={handleCopyCurl}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                {copiedCurl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied cURL</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy cURL</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs font-mono leading-relaxed text-emerald-300 overflow-x-auto whitespace-pre">
              {liveCurl}
            </pre>
          </section>

          {/* Execution Response & JSON Schema Validator */}
          <section aria-label="Response output and schema validator" className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Response Output &amp; JSON Schema Validator
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {apiResponse
                    ? `Executed ${apiResponse.resolvedUrl} · ${apiResponse.latencyMs}ms`
                    : 'Click Send Request to execute endpoint or toggle Custom Response Validator below.'}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {apiResponse && (
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      apiResponse.statusCode >= 400 ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    HTTP {apiResponse.statusText}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setCustomValidationMode((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {customValidationMode ? 'View Live Response' : 'Validate Custom JSON'}
                  </span>
                </button>
              </div>
            </div>

            {/* JSON Response Viewer or Editable Validator */}
            {customValidationMode ? (
              <div className="space-y-2">
                <label htmlFor="custom-response-json" className="text-xs font-medium text-slate-700 block">
                  Paste or Edit Response JSON to Validate Against OpenAPI Contract:
                </label>
                <textarea
                  id="custom-response-json"
                  rows={7}
                  value={customResponseText}
                  onChange={(e) => setCustomResponseText(e.target.value)}
                  spellCheck={false}
                  className="w-full p-3 font-mono text-xs bg-slate-950 text-slate-100 border border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            ) : (
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {apiResponse
                    ? apiResponse.responseBodyJson
                    : JSON.stringify(activeEndpoint.sampleSuccessResponse, null, 2)}
                </pre>
              </div>
            )}

            {/* Schema Validation Matrix */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  Response Contract Verification ({activeResponseValidation.passedCount}/
                  {activeResponseValidation.totalRules} Rules Passed)
                </span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    activeResponseValidation.isValid ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  Compliance: {activeResponseValidation.compliancePercent}% ·{' '}
                  {activeResponseValidation.isValid ? 'SCHEMA VALID' : 'SCHEMA MISMATCH'}
                </span>
              </div>

              {activeResponseValidation.parseError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded text-xs font-mono text-rose-800">
                  JSON Parse Error: {activeResponseValidation.parseError}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2 pr-4">Response Field</th>
                      <th className="py-2 pr-4">Expected Type</th>
                      <th className="py-2 pr-4">Actual Type</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Validation Diagnostic</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {activeResponseValidation.fieldResults.map((res) => (
                      <tr key={res.field} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900">
                          {res.field}
                          {res.required ? ' *' : ''}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-slate-700">
                          {res.expectedType}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-slate-700">
                          {res.actualType}
                        </td>
                        <td
                          className={`py-2.5 pr-4 font-mono font-semibold ${
                            res.passed ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {res.passed ? 'PASS' : 'FAIL'}
                        </td>
                        <td className="py-2.5 text-slate-600">{res.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
