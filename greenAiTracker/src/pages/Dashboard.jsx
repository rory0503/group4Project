import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, ArrowRight, X } from "lucide-react";
import useLocalStorage from "../hooks/useLocalStorage";
import useModels from "../hooks/useModels";
import { tips } from "../data/models";
import { METRICS, byId, average, sortModels } from "../lib/helpers";
import exportCsv from "../lib/exportCsv";
import { DEFAULT_TOKEN_SCALE_ID, TOKEN_SCALES, getTokenScale } from "../lib/tokenScale";
import StatCard from "../components/DashboardComponents/StatCard";
import TipsElement from "../components/DashboardComponents/TipsElement";
import MetricPicker from "../components/MetricPicker";
import ModelPicker from "../components/ModelPicker";
import ModelTable from "../components/ModelTable";
import TrendChart from "../components/TrendChart";
import useFavourites, { favouritesFirst } from "../hooks/useFavourites";
import "../styles/dashboard.css";

export default function Dashboard() {
  const { models, loading, error } = useModels();
  const [primaryId, setPrimaryId] = useLocalStorage("selected", "");
  // the defaults saved on the Profile page (default metric and time range)
  const [profileSettings] = useLocalStorage("profile-settings", {});
  const [secondId, setSecondId] = useState(null);
  const [metric, setMetric] = useState(profileSettings.metric ?? "water");
  const [mode, setMode] = useState("year");
  const [range, setRange] = useState(profileSettings.range ?? "all");
  const [tokenScaleId, setTokenScaleId] = useState(DEFAULT_TOKEN_SCALE_ID);
  const [sort, setSort] = useState({ key: "score", dir: "desc" });
  const [favourites] = useFavourites();
  const pickerModels = favouritesFirst(models, favourites);

  // find model by id or default to first model
  const model = byId(models, primaryId) ?? models[0];
  const meta = METRICS[metric];
  const activeScale = useMemo(() => getTokenScale(tokenScaleId), [tokenScaleId]);

  // Clicking the same heading flips the direction; a new heading starts ascending
  // (the score starts highest first).
  function handleSort(key) {
    setSort((s) => ({
      key,
      dir: s.key === key ? (s.dir === "asc" ? "desc" : "asc") : key === "score" ? "desc" : "asc",
    }));
  }

  function resetFilters() {
    setSecondId(null);
    setMetric(profileSettings.metric ?? "water");
    setMode("year");
    setRange(profileSettings.range ?? "all");
    setTokenScaleId(DEFAULT_TOKEN_SCALE_ID);
    setSort({ key: "score", dir: "desc" });
  }

  // The top 3 models by score, plus the models being viewed, which is displayed at top of table.
  const ids = new Set(sortModels(models, "score", "desc").slice(0, 3).map((m) => m.id));
  if (model) ids.add(model.id);
  if (secondId) ids.add(secondId);
  const tableModels = sortModels(models.filter((m) => ids.has(m.id)), sort.key, sort.dir);

  // The lines on the chart: the chosen model, plus the second model if there is one.
  // (slot 0 and 1 pick the line colours.)
  const second = secondId ? byId(models, secondId) : null;
  const chartItems = [{ model, slot: 0 }, ...(second ? [{ model: second, slot: 1 }] : [])];

  // message at top of page containing chosen models name.
  return (
    <main id="main" className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>AI Model Expenditure</h1>
            {model && (
              <p>The yearly resource footprint of <strong>{model.name}</strong>, and how it compares.</p>
            )}
          </div>

          <button className="btn btn-outline" type="button" onClick={resetFilters}>
            Reset filters
          </button>
        </div>

        {/* There for when the backend is connected, showing if the data is loading, if there is an error or if there are no models available. */}
        {loading && <p className="card">Loading model data…</p>}
        {error && <div className="notice">We couldn't load the model data. Try again in a moment.</div>}
        {!loading && !error && !model && <p className="card">No models are available yet.</p>}

        {/* If a model is selected, show the dashboard content. */}
        {model && (
          <>
            {/* statcards for each metric of model. */}
            <section className="stats" aria-label="Key figures">
              {Object.values(METRICS).map((m) => (
                <StatCard
                  key={m.key}
                  meta={m}
                  model={model}
                  average={average(models, m.key)}
                  tokenScaleId={tokenScaleId}
                />
              ))}
            </section>

            {/* model picker. */}
            <section className="section" aria-labelledby="trend-title">
              <div className="toolbar">
                <div className="field">
                  <span className="label">Model</span>
                  <ModelPicker
                    models={pickerModels}
                    value={model.id}
                    onChange={setPrimaryId}
                    label="Model"
                    exclude={secondId ? [secondId] : []}
                  />
                </div>

                {/* model picker for comparison. */}
                <div className="field">
                  <span className="label">Compare with <span className="hint">(optional)</span></span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <ModelPicker
                        models={pickerModels}
                        value={secondId}
                        onChange={setSecondId}
                        label="Compare with"
                        placeholder="Add a second model"
                        exclude={[model.id]}
                      />
                    </div>
                    {secondId && (
                      <button
                        className="btn btn-outline"
                        type="button"
                        aria-label="Remove second model"
                        onClick={() => setSecondId(null)}
                      >
                        <X className="icon icon-sm" />
                      </button>
                    )}
                  </div>
                </div>

                {/* token scale filter for the graph (per token, per 1k tokens, etc.) */}
                <div className="field">
                  <label className="label" htmlFor="token-scale">Token scale</label>
                  <select
                    className="select"
                    id="token-scale"
                    value={tokenScaleId}
                    onChange={(e) => setTokenScaleId(e.target.value)}
                  >
                    {TOKEN_SCALES.map((scale) => (
                      <option key={scale.id} value={scale.id}>
                        {scale.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* change view of the chart to be per year or cumulative. */}
                <div className="field">
                  <label className="label" htmlFor="mode">View</label>
                  <select className="select" id="mode" value={mode} onChange={(e) => setMode(e.target.value)}>
                    <option value="year">Per year</option>
                    <option value="cumulative">Cumulative (running total)</option>
                  </select>
                </div>

                {/* time range for graph. */}
                <div className="field">
                  <label className="label" htmlFor="range">Time range</label>
                  <select className="select" id="range" value={range} onChange={(e) => setRange(e.target.value)}>
                    <option value="all">2020 – 2030</option>
                    <option value="last5">Last 5 years</option>
                    <option value="proj">Projection only</option>
                  </select>
                </div>
              </div>

              <div className="chart-layout">
                <div className="card chart-card">
                  <div className="chart-head">
                    <h2 id="trend-title">{meta.title} over time</h2>
                    <span className="hint">{activeScale.label}</span>
                  </div>
                  {/* the line chart, with its own key (legend) and axis labels */}
                  <TrendChart
                    items={chartItems}
                    metric={metric}
                    mode={mode}
                    range={range}
                    tokenScaleId={tokenScaleId}
                  />
                </div>

                <div className="card">
                  <MetricPicker value={metric} onChange={setMetric} />
                </div>
              </div>
            </section>

            {/* table info. */}
            <section className="section" aria-labelledby="table-title">
              <div className="section-head">
                <div>
                  <h2 id="table-title">How it ranks</h2>
                  <p>Top 3 models by sustainability score, plus the model you're viewing.</p>
                </div>
                {/* export data button. */}
                <button className="btn btn-outline" type="button" onClick={() => exportCsv( models, "green-ai-tracker-models.csv", tokenScaleId)}>
                  <Download className="icon icon-sm" />Export data
                </button>
              </div>

              <ModelTable
                models={tableModels}
                selectedId={model.id}
                sort={sort}
                onSort={handleSort}
                showRank
                tokenScaleId={tokenScaleId}
              />

              <Link className="btn btn-primary btn-block" to="/rankings" style={{ marginTop: 12 }}>
                View full rankings<ArrowRight className="icon icon-sm" />
              </Link>
            </section>

            {/* tips element at bottom of webpage. */}
            <section className="section" aria-labelledby="tips-title">
              <div className="section-head">
                <h2 id="tips-title">Sustainable AI prompt tips</h2>
              </div>
              <TipsElement tips={tips} />
            </section>
          </>
        )}
      </div>
    </main>
  );
}