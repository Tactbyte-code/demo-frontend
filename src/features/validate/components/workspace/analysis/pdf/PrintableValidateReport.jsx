
"use client";

const formatNumber = (value, decimals = 1) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return "N/A";

    return Number(value).toLocaleString("en-US", {
        maximumFractionDigits: decimals,
    });
};

const formatCurrency = (value, currency = "USD") => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return "N/A";

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(value);
};

const formatPercent = (value, decimals = 1) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return "N/A";
    return `${formatNumber(value, decimals)}%`;
};

const formatDate = (value) => {
    if (!value) return "N/A";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

const titleCase = (value) => {
    if (!value) return "N/A";

    return String(value)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const Section = ({ number, title, children }) => (
    <section className="validate-print-section">
        <div className="validate-print-section-heading">
            <span>{number}</span>
            <h2>{title}</h2>
        </div>
        {children}
    </section>
);

const PrintCard = ({ title, children, className = "" }) => (
    <div className={`validate-print-card ${className}`}>
        {title && <h3>{title}</h3>}
        {children}
    </div>
);

const Metric = ({ label, value, note }) => (
    <div className="validate-print-metric">
        <span>{label}</span>
        <strong>{value ?? "N/A"}</strong>
        {note && <small>{note}</small>}
    </div>
);

const BulletList = ({ items, emptyText = "No information available." }) => (
    items?.length ? (
        <ul className="validate-print-list">
            {items.map((item, index) => (
                <li key={index}>
                    {typeof item === "string" ? item : item?.text || item?.name || "N/A"}
                </li>
            ))}
        </ul>
    ) : (
        <p className="validate-print-muted">{emptyText}</p>
    )
);

const ScoreBar = ({ score }) => {
    if (score === null || score === undefined) {
        return <span className="validate-print-muted">Insufficient data</span>;
    }

    return (
        <div className="validate-print-score-bar">
            <div>
                <span style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
            </div>
            <strong>{formatNumber(score)}</strong>
        </div>
    );
};

const DataTable = ({ headers, rows }) => (
    <table className="validate-print-table">
        <thead>
            <tr>
                {headers.map((header) => (
                    <th key={header}>{header}</th>
                ))}
            </tr>
        </thead>
        <tbody>
            {rows.map((row, index) => (
                <tr key={index}>
                    {row.map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell ?? "N/A"}</td>
                    ))}
                </tr>
            ))}
        </tbody>
    </table>
);

const NarrativeSection = ({ label, section, score, confidence }) => {
    if (!section?.summary) return null;

    return (
        <PrintCard title={label}>
            <div className="validate-print-inline-meta">
                {score !== null && score !== undefined && (
                    <span>Score: {formatNumber(score)}/100</span>
                )}
                {confidence && <span>Confidence: {titleCase(confidence)}</span>}
            </div>

            <p>{section.summary}</p>

            {section.source_ids?.length > 0 && (
                <p className="validate-print-muted">
                    Source references: {section.source_ids.join(", ")}
                </p>
            )}
        </PrintCard>
    );
};

const ParameterDetails = ({ parameters, narrative }) => {
    const sections = [
        { key: "pain", label: "Problem and pain-point severity" },
        { key: "market", label: "Market size and growth" },
        { key: "competition", label: "Competition and differentiation" },
        { key: "demand", label: "Demand signals" },
        { key: "unit_economics", label: "Unit economics and pricing" },
        { key: "cost", label: "Startup cost and runway" },
        { key: "regulatory", label: "Feasibility and regulatory risk" },
        { key: "survival_funding", label: "Funding climate and survival" },
        { key: "macro", label: "Macro and timing" },
    ];

    return (
        <div className="validate-print-stack">
            {sections.map(({ key, label }) => {
                const parameter = parameters?.[key];

                if (!parameter) return null;

                return (
                    <div className="validate-print-detail" key={key}>
                        <div className="validate-print-detail-heading">
                            <h3>{label}</h3>
                            <strong>
                                {parameter.score === null || parameter.score === undefined
                                    ? "N/A"
                                    : `${formatNumber(parameter.score)}/100`}
                            </strong>
                        </div>

                        <div className="validate-print-inline-meta">
                            {parameter.band && <span>{titleCase(parameter.band)}</span>}
                            {parameter.confidence && (
                                <span>{titleCase(parameter.confidence)} confidence</span>
                            )}
                            {parameter.status && (
                                <span>{titleCase(parameter.status)}</span>
                            )}
                            {parameter.locked && <span>Locked</span>}
                        </div>

                        {parameter.reason && (
                            <p className="validate-print-muted">{parameter.reason}</p>
                        )}

                        <NarrativeSection
                            label="Analysis"
                            section={narrative?.sections?.[key]}
                        />

                        {key === "pain" && (
                            <>
                                {parameter.themes?.length > 0 && (
                                    <PrintCard title="Identified pain themes">
                                        <DataTable
                                            headers={["Theme", "Posts", "Average intensity"]}
                                            rows={parameter.themes.map((theme) => [
                                                theme.label,
                                                theme.post_count,
                                                formatNumber(theme.avg_intensity, 2),
                                            ])}
                                        />
                                    </PrintCard>
                                )}

                                {parameter.top_evidence?.length > 0 && (
                                    <PrintCard title="Top evidence">
                                        {parameter.top_evidence.map((evidence, index) => (
                                            <div className="validate-print-evidence" key={index}>
                                                <p>{evidence.excerpt}</p>
                                                <div className="validate-print-inline-meta">
                                                    <span>Source: {titleCase(evidence.source)}</span>
                                                    <span>Intensity: {evidence.intensity ?? "N/A"}</span>
                                                    <span>Payment signal: {titleCase(evidence.payment_signal)}</span>
                                                </div>
                                                {evidence.url && (
                                                    <a href={evidence.url}>{evidence.url}</a>
                                                )}
                                            </div>
                                        ))}
                                    </PrintCard>
                                )}

                                {parameter.counts && (
                                    <PrintCard title="Evidence collection">
                                        <div className="validate-print-metrics">
                                            <Metric label="Collected" value={parameter.counts.collected} />
                                            <Metric label="After deduplication" value={parameter.counts.after_dedupe} />
                                            <Metric label="After filtering" value={parameter.counts.after_filter} />
                                            <Metric label="Relevant" value={parameter.counts.relevant} />
                                        </div>
                                    </PrintCard>
                                )}
                            </>
                        )}

                        {key === "market" && (
                            <PrintCard title="Market sizing">
                                {["tam", "sam", "som"].map((marketKey) => {
                                    const market = parameter[marketKey];

                                    if (!market) return null;

                                    return (
                                        <div className="validate-print-subsection" key={marketKey}>
                                            <h4>{marketKey.toUpperCase()} — {titleCase(market.label)}</h4>
                                            <div className="validate-print-metrics">
                                                <Metric
                                                    label="Estimated value"
                                                    value={formatCurrency(market.value, market.currency)}
                                                />
                                                <Metric label="Users" value={formatNumber(market.users, 0)} />
                                                <Metric
                                                    label="Low estimate"
                                                    value={formatCurrency(market.range?.low, market.currency)}
                                                />
                                                <Metric
                                                    label="High estimate"
                                                    value={formatCurrency(market.range?.high, market.currency)}
                                                />
                                            </div>
                                            {market.formula && <p className="validate-print-muted">Formula: {market.formula}</p>}
                                        </div>
                                    );
                                })}

                                {parameter.growth && (
                                    <p>
                                        Estimated CAGR: {formatPercent(parameter.growth.cagr_pct)}
                                        {" · "}
                                        Confidence: {titleCase(parameter.growth.confidence)}
                                    </p>
                                )}

                                {parameter.cross_check && (
                                    <p>
                                        Cross-check divergence: {formatPercent(parameter.cross_check.divergence_pct)}
                                    </p>
                                )}
                            </PrintCard>
                        )}

                        {key === "competition" && (
                            <>
                                <PrintCard title="Competitive landscape">
                                    <div className="validate-print-inline-meta">
                                        <span>Saturation: {titleCase(parameter.saturation)}</span>
                                        <span>Incumbent strength: {titleCase(parameter.incumbent_strength)}</span>
                                        <span>Direct competitors: {parameter.counts?.direct ?? parameter.direct_competitors?.length ?? 0}</span>
                                    </div>
                                    {parameter.gap_candidates?.length > 0 && (
                                        <>
                                            <h4>Potential market gaps</h4>
                                            <BulletList items={parameter.gap_candidates} />
                                        </>
                                    )}
                                </PrintCard>

                                {parameter.direct_competitors?.length > 0 && (
                                    <PrintCard title="Direct competitors">
                                        {parameter.direct_competitors.map((competitor, index) => (
                                            <div className="validate-print-competitor" key={index}>
                                                <h4>{competitor.name}</h4>
                                                <p>{competitor.offering}</p>
                                                <div className="validate-print-inline-meta">
                                                    <span>Pricing: {titleCase(competitor.pricing_model)}</span>
                                                    <span>Confidence: {titleCase(competitor.confidence)}</span>
                                                    {competitor.target_segment && (
                                                        <span>Target: {competitor.target_segment}</span>
                                                    )}
                                                </div>
                                                {competitor.price_from && (
                                                    <p>
                                                        Starting price: {competitor.price_from.currency}
                                                        {formatNumber(competitor.price_from.amount, 2)}
                                                        {" · "}
                                                        {titleCase(competitor.price_from.period)}
                                                    </p>
                                                )}
                                                {competitor.strengths?.length > 0 && (
                                                    <p>Strengths: {competitor.strengths.join(", ")}</p>
                                                )}
                                                {competitor.weaknesses?.length > 0 && (
                                                    <p>Weaknesses: {competitor.weaknesses.join(", ")}</p>
                                                )}
                                                {competitor.evidence_url && (
                                                    <a href={competitor.evidence_url}>{competitor.evidence_url}</a>
                                                )}
                                            </div>
                                        ))}
                                    </PrintCard>
                                )}
                            </>
                        )}

                        {key === "demand" && (
                            <>
                                {parameter.signals?.length > 0 && (
                                    <PrintCard title="Demand signals">
                                        {parameter.signals.map((signal, index) => (
                                            <div className="validate-print-evidence" key={index}>
                                                <h4>{signal.name}</h4>
                                                <div className="validate-print-inline-meta">
                                                    <span>Direction: {titleCase(signal.direction)}</span>
                                                    <span>Change: {formatPercent(signal.change_pct)}</span>
                                                    <span>Source type: {titleCase(signal.source_type)}</span>
                                                </div>
                                                {signal.series?.length > 0 && (
                                                    <DataTable
                                                        headers={["Period", "Value"]}
                                                        rows={signal.series.map((item) => [
                                                            item.period,
                                                            formatNumber(item.value, 0),
                                                        ])}
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </PrintCard>
                                )}

                                {parameter.search_interest && (
                                    <p className="validate-print-muted">
                                        Search interest: {parameter.search_interest.available ? "Available" : "Unavailable"}
                                        {parameter.search_interest.reason ? ` — ${parameter.search_interest.reason}` : ""}
                                    </p>
                                )}

                                {parameter.relevant_discussions !== undefined && (
                                    <p>Relevant discussions: {parameter.relevant_discussions}</p>
                                )}
                            </>
                        )}

                        {key === "unit_economics" && (
                            <PrintCard title="Unit economics">
                                {parameter.model && (
                                    <>
                                        <div className="validate-print-metrics">
                                            <Metric label="Monthly ARPU" value={formatCurrency(parameter.model.arpu_monthly, parameter.model.currency)} />
                                            <Metric label="Customer acquisition cost" value={formatCurrency(parameter.model.cac, parameter.model.currency)} />
                                            <Metric label="Monthly churn" value={formatPercent(parameter.model.monthly_churn * 100)} />
                                            <Metric label="Gross margin" value={formatPercent(parameter.model.gross_margin * 100)} />
                                        </div>
                                        <p className="validate-print-muted">Model inputs: {titleCase(parameter.model.label)}</p>
                                    </>
                                )}

                                {parameter.derived && (
                                    <div className="validate-print-metrics">
                                        <Metric label="Lifetime value" value={formatCurrency(parameter.derived.ltv, parameter.derived.currency)} />
                                        <Metric label="LTV / CAC ratio" value={formatNumber(parameter.derived.ltv_cac_ratio, 2)} />
                                        <Metric label="CAC payback" value={`${formatNumber(parameter.derived.cac_payback_months)} months`} />
                                        <Metric label="Break-even users" value={formatNumber(parameter.derived.break_even_paying_users, 0)} />
                                    </div>
                                )}

                                {parameter.pricing_benchmarks && (
                                    <p>
                                        Pricing benchmark: median monthly price{" "}
                                        {formatCurrency(
                                            parameter.pricing_benchmarks.monthly_price?.median,
                                            parameter.pricing_benchmarks.currency
                                        )}
                                        {" · "}
                                        Sample size: {parameter.pricing_benchmarks.sample_size ?? "N/A"}
                                    </p>
                                )}
                            </PrintCard>
                        )}

                        {key === "macro" && parameter.indicators?.length > 0 && (
                            <PrintCard title="Macroeconomic indicators">
                                <DataTable
                                    headers={["Indicator", "Value", "Year", "Data label"]}
                                    rows={parameter.indicators.map((indicator) => [
                                        indicator.name,
                                        formatNumber(indicator.value, 2),
                                        indicator.year,
                                        titleCase(indicator.label),
                                    ])}
                                />
                            </PrintCard>
                        )}

                        {key === "regulatory" && (
                            <PrintCard title="Regulatory requirements">
                                <p>
                                    Complexity: {titleCase(parameter.complexity)}
                                    {" · "}
                                    Legal review recommended: {parameter.legal_review_recommended ? "Yes" : "No"}
                                </p>
                                {parameter.requirements?.length > 0 ? (
                                    parameter.requirements.map((requirement, index) => (
                                        <div className="validate-print-evidence" key={index}>
                                            <h4>{requirement.requirement}</h4>
                                            <p>
                                                Authority: {requirement.authority || "N/A"}
                                                {" · "}
                                                Applies to: {requirement.applies_to || "N/A"}
                                            </p>
                                            {requirement.conditional && <p>Conditional requirement</p>}
                                            {requirement.note && <p>Note: {requirement.note}</p>}
                                            {requirement.url && <a href={requirement.url}>{requirement.url}</a>}
                                        </div>
                                    ))
                                ) : (
                                    <p className="validate-print-muted">No regulatory requirements were identified.</p>
                                )}
                            </PrintCard>
                        )}

                        {key === "survival_funding" && (
                            <PrintCard title="Funding and survival indicators">
                                {parameter.funding_activity && (
                                    <p>Rounds or grants identified: {parameter.funding_activity.rounds_or_grants ?? "N/A"}</p>
                                )}
                                {parameter.reference_benchmarks?.length > 0 && (
                                    <DataTable
                                        headers={["Benchmark", "Value", "Year", "Region"]}
                                        rows={parameter.reference_benchmarks.map((benchmark) => [
                                            benchmark.label,
                                            formatPercent(benchmark.value_pct),
                                            benchmark.year,
                                            benchmark.region || "N/A",
                                        ])}
                                    />
                                )}
                            </PrintCard>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default function PrintableValidateReport({ summary, queryId }) {
    if (!summary) return null;

    const idea = summary.idea || {};
    const overall = summary.overall || {};
    const narrative = summary.narrative || {};
    const parameters = summary.parameters || {};
    const scoreBreakdown = overall.score_breakdown || [];
    const sources = summary.sources || [];
    const assumptions = summary.assumptions || [];
    const dataQuality = summary.data_quality || {};

    const scoredParameters = scoreBreakdown.filter(
        (item) => item.status === "scored" && item.score !== null && item.score !== undefined
    ).length;

    return (
        <div className="validate-print-report">
            <div className="validate-print-cover">
                <div className="validate-print-brand">ProblemPulse AI</div>
                <div className="validate-print-cover-content">
                    <p className="validate-print-eyebrow">Idea validation report</p>
                    <h1>{idea.idea || "Untitled idea"}</h1>
                    <p className="validate-print-cover-description">
                        AI-powered market, demand, competition and business viability assessment.
                    </p>

                    <div className="validate-print-verdict">
                        <span>Overall viability</span>
                        <strong>{formatNumber(overall.viability_score)}/100</strong>
                        <b>{overall.band || "Not rated"}</b>
                    </div>
                </div>

                <div className="validate-print-cover-footer">
                    <span>Report ID: {summary.report_id || queryId || "N/A"}</span>
                    <span>Generated: {formatDate(summary.generated_at)}</span>
                </div>
            </div>

            <Section number="01" title="Executive overview">
                <PrintCard>
                    <div className="validate-print-metrics">
                        <Metric label="Viability score" value={`${formatNumber(overall.viability_score)}/100`} />
                        <Metric label="Overall assessment" value={overall.band} />
                        <Metric label="Confidence" value={titleCase(overall.confidence)} />
                        <Metric label="Parameters scored" value={`${scoredParameters}/${scoreBreakdown.length}`} />
                    </div>
                </PrintCard>

                <PrintCard title="Executive summary">
                    <p>{narrative.executive_summary || overall.verdict || "No executive summary available."}</p>
                </PrintCard>

                {overall.verdict && (
                    <PrintCard title="Overall verdict">
                        <p>{overall.verdict}</p>
                    </PrintCard>
                )}

                <div className="validate-print-two-column">
                    <PrintCard title="Key strengths">
                        <BulletList items={overall.strengths} />
                    </PrintCard>
                    <PrintCard title="Key risks">
                        <BulletList items={overall.risks} />
                    </PrintCard>
                </div>

                <PrintCard title="Idea profile">
                    <DataTable
                        headers={["Field", "Details"]}
                        rows={[
                            ["Business idea", idea.idea],
                            ["Business type", titleCase(idea.business_type)],
                            ["Target segment", idea.target_segment],
                            ["Problem statement", idea.problem_statement],
                            ["Location", idea.location || "Not specified"],
                            ["Country code", idea.country_iso2],
                        ]}
                    />
                </PrintCard>
            </Section>

            <Section number="02" title="Viability score breakdown">
                <PrintCard>
                    <p className="validate-print-muted">
                        {overall.scale || "Scores are rated from 0 to 100."}
                    </p>
                    {scoreBreakdown.map((item) => (
                        <div className="validate-print-score-row" key={item.parameter || item.label}>
                            <div className="validate-print-score-row-heading">
                                <strong>{item.label}</strong>
                                <span>
                                    {item.score === null || item.score === undefined
                                        ? "Insufficient data"
                                        : `${formatNumber(item.score)}/100`}
                                </span>
                            </div>
                            <ScoreBar score={item.score} />
                            <div className="validate-print-inline-meta">
                                <span>Weight: {formatPercent((item.weight || 0) * 100)}</span>
                                <span>Rating: {titleCase(item.rating)}</span>
                                <span>Confidence: {titleCase(item.confidence)}</span>
                                <span>Status: {titleCase(item.status)}</span>
                            </div>
                        </div>
                    ))}
                </PrintCard>
            </Section>

            <Section number="03" title="Detailed parameter analysis">
                <ParameterDetails parameters={parameters} narrative={narrative} />
            </Section>

            <Section number="04" title="Recommended next steps">
                <PrintCard>
                    <BulletList items={narrative.next_steps} emptyText="No next steps available." />
                </PrintCard>
            </Section>

            <Section number="05" title="Assumptions and data quality">
                <PrintCard title="Model assumptions">
                    {assumptions.length > 0 ? (
                        <DataTable
                            headers={["Assumption", "Value", "Unit", "Editable"]}
                            rows={assumptions.map((assumption) => [
                                assumption.name,
                                assumption.value === null
                                    ? "Not specified"
                                    : assumption.unit === "ratio"
                                        ? formatPercent(assumption.value * 100)
                                        : assumption.unit === "currency"
                                            ? formatCurrency(assumption.value)
                                            : formatNumber(assumption.value, 2),
                                titleCase(assumption.unit),
                                assumption.editable ? "Yes" : "No",
                            ])}
                        />
                    ) : (
                        <p className="validate-print-muted">No assumptions supplied.</p>
                    )}
                </PrintCard>

                <PrintCard title="Data quality">
                    <div className="validate-print-metrics">
                        <Metric label="Evidence items used" value={dataQuality.evidence_items_used} />
                        <Metric label="Evidence items available" value={dataQuality.evidence_items_total} />
                        <Metric label="Relevant evidence" value={dataQuality.evidence_items_relevant} />
                        <Metric label="Parameters scored" value={dataQuality.parameters_scored} />
                        <Metric label="Parameters insufficient" value={dataQuality.parameters_insufficient?.length} />
                        <Metric label="Oldest data year" value={dataQuality.oldest_data_year} />
                    </div>

                    {dataQuality.limitations?.length > 0 && (
                        <>
                            <h4>Limitations</h4>
                            <BulletList items={dataQuality.limitations} />
                        </>
                    )}

                    {dataQuality.parameters_insufficient?.length > 0 && (
                        <>
                            <h4>Parameters with insufficient data</h4>
                            <BulletList items={dataQuality.parameters_insufficient} />
                        </>
                    )}
                </PrintCard>
            </Section>

            <Section number="06" title="Sources and references">
                <PrintCard>
                    {sources.length > 0 ? (
                        sources.map((source, index) => (
                            <div className="validate-print-source" key={source.id || index}>
                                <div>
                                    <strong>{index + 1}. {source.name}</strong>
                                    <span>{source.type} · {source.license || "License not specified"}</span>
                                </div>
                                {source.used_for?.length > 0 && (
                                    <p>Used for: {source.used_for.map(titleCase).join(", ")}</p>
                                )}
                                <p>Retrieved: {formatDate(source.retrieved_at)}</p>
                                {source.url && <a href={source.url}>{source.url}</a>}
                            </div>
                        ))
                    ) : (
                        <p className="validate-print-muted">No sources supplied.</p>
                    )}
                </PrintCard>
            </Section>

            <div className="validate-print-disclaimer">
                <strong>Important disclaimer</strong>
                <p>
                    {summary.disclaimer ||
                        "This report supports, but does not replace, primary customer research. Scores are directional estimates, not probabilities of success."}
                </p>
                <p>
                    Figures labelled estimated or assumed are directional inputs and should
                    be independently validated before making business or investment decisions.
                </p>
            </div>

            <footer className="validate-print-footer">
                <span>ProblemPulse AI · Idea Validation</span>
                <span>{summary.report_id || queryId || ""}</span>
            </footer>
        </div>
    );
}
