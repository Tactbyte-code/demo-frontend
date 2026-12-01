
"use client";

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const formatSubreddit = (value) => {
    if (!value) return "All relevant subreddits";

    return String(value)
        .replace(/^multiple:\s*/i, "")
        .split(", ")
        .map((item) => item.trim())
        .join(", ");
};

const SectionTitle = ({ number, title, description }) => (
    <div className="reddit-print-section-title">
        <span>{number}</span>
        <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
        </div>
    </div>
);

const PrintLabel = ({ children }) => (
    <p className="reddit-print-label">{children}</p>
);

const PrintCard = ({ children, className = "" }) => (
    <div className={`reddit-print-card ${className}`}>
        {children}
    </div>
);

const StatCard = ({ label, value }) => (
    <div className="reddit-print-stat">
        <p>{value ?? "—"}</p>
        <span>{label}</span>
    </div>
);

const PrintableRedditReport = ({
    summary,
    sources = [],
    query,
    queryId,
}) => {
    if (!summary) return null;

    const themes = summary.themes || [];
    const actions = (summary.actionable_next_steps || []).map((item) => {
        if (typeof item === "string") {
            return { step: item };
        }

        return item || {};
    });

    const marketSignals = summary.market_signals || {};
    const meta = summary.meta || {};

    return (
        <div className="print-report reddit-print-report">
            {/* Cover */}
            <section className="reddit-print-cover">
                <div className="reddit-print-brand">
                    <span className="reddit-print-brand-icon">R</span>
                    <span>ProblemPulse</span>
                </div>

                <div className="reddit-print-cover-content">
                    <p className="reddit-print-eyebrow">
                        REDDIT ANALYSIS REPORT
                    </p>

                    <h1>{query || summary.search_query || "Reddit Analysis"}</h1>

                    <p className="reddit-print-cover-description">
                        An analysis of community discussions, recurring pain
                        points, user sentiment and actionable market signals
                        gathered from Reddit.
                    </p>

                    <div className="reddit-print-cover-meta">
                        <div>
                            <span>Subreddit scope</span>
                            <strong>{formatSubreddit(summary.subreddit)}</strong>
                        </div>

                        <div>
                            <span>Analysis date</span>
                            <strong>{formatDate(summary.analyzed_at)}</strong>
                        </div>

                        <div>
                            <span>Report ID</span>
                            <strong>{queryId || summary.query_id || summary.id || "—"}</strong>
                        </div>
                    </div>
                </div>

                <div className="reddit-print-cover-footer">
                    <span>AI-powered community intelligence</span>
                    <span>problempulse.ai</span>
                </div>
            </section>

            {/* Overview */}
            <section className="reddit-print-section">
                <SectionTitle
                    number="01"
                    title="Executive Overview"
                    description="A high-level summary of the findings from Reddit discussions."
                />

                <div className="reddit-print-stats">
                    <StatCard
                        label="Total signals"
                        value={summary.total_signals}
                    />
                    <StatCard
                        label="Themes identified"
                        value={themes.length}
                    />
                    <StatCard
                        label="Posts analyzed"
                        value={meta.total_posts}
                    />
                    <StatCard
                        label="Comments analyzed"
                        value={meta.total_comments}
                    />
                </div>

                <PrintCard>
                    <PrintLabel>Overall sentiment</PrintLabel>
                    <span className={`reddit-print-sentiment ${String(summary.overall_sentiment || "neutral").toLowerCase()}`}>
                        {summary.overall_sentiment || "Neutral"}
                    </span>

                    {summary.direct_answer && (
                        <div className="reddit-print-content-block">
                            <PrintLabel>Direct answer</PrintLabel>
                            <p>{summary.direct_answer}</p>
                        </div>
                    )}

                    {summary.executive_summary && (
                        <div className="reddit-print-content-block">
                            <PrintLabel>Executive summary</PrintLabel>
                            <p>{summary.executive_summary}</p>
                        </div>
                    )}
                </PrintCard>
            </section>

            {/* Themes and core issues */}
            <section className="reddit-print-section">
                <SectionTitle
                    number="02"
                    title="Core Issues & Themes"
                    description={`${themes.length} themes identified from the analyzed discussions.`}
                />

                {themes.length === 0 ? (
                    <p className="reddit-print-empty">No themes identified.</p>
                ) : (
                    themes.map((theme, themeIndex) => (
                        <div className="reddit-print-theme" key={theme.id || themeIndex}>
                            <div className="reddit-print-theme-header">
                                <div>
                                    <span className="reddit-print-index">
                                        THEME {String(themeIndex + 1).padStart(2, "0")}
                                    </span>
                                    <h3>{theme.title}</h3>
                                </div>

                                <span className={`reddit-print-sentiment ${String(theme.sentiment || "neutral").toLowerCase()}`}>
                                    {theme.sentiment || "Neutral"}
                                </span>
                            </div>

                            <div className="reddit-print-theme-metrics">
                                <span>{theme.signal_count ?? 0} signals</span>
                                <span>{theme.relevance_score ?? "—"}% relevance</span>
                            </div>

                            {theme.summary && (
                                <p className="reddit-print-paragraph">
                                    {theme.summary}
                                </p>
                            )}

                            {theme.brands_mentioned?.length > 0 && (
                                <div className="reddit-print-content-block">
                                    <PrintLabel>Brands mentioned</PrintLabel>
                                    <div className="reddit-print-tags">
                                        {theme.brands_mentioned.map((brand, i) => (
                                            <span key={i}>{brand}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {theme.demographic_signals?.length > 0 && (
                                <div className="reddit-print-content-block">
                                    <PrintLabel>Demographic signals</PrintLabel>
                                    <div className="reddit-print-tags">
                                        {theme.demographic_signals.map((item, i) => (
                                            <span key={i}>{item}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {theme.pain_points?.length > 0 && (
                                <div className="reddit-print-subsection">
                                    <PrintLabel>
                                        Pain points ({theme.pain_points.length})
                                    </PrintLabel>

                                    {theme.pain_points.map((point, pointIndex) => (
                                        <PrintCard
                                            key={pointIndex}
                                            className="reddit-print-pain-point"
                                        >
                                            <h4>{point.issue}</h4>

                                            <div className="reddit-print-tags">
                                                {point.severity && (
                                                    <span>{point.severity} severity</span>
                                                )}
                                                {point.impact && (
                                                    <span>{point.impact} impact</span>
                                                )}
                                                {point.sentiment && (
                                                    <span>{point.sentiment} sentiment</span>
                                                )}
                                            </div>

                                            {point.impact && (
                                                <div className="reddit-print-content-block">
                                                    <PrintLabel>Impact</PrintLabel>
                                                    <p>{point.impact}</p>
                                                </div>
                                            )}

                                            {point.example_quote && (
                                                <div className="reddit-print-quote">
                                                    <PrintLabel>Example from Reddit</PrintLabel>
                                                    <p>“{point.example_quote}”</p>
                                                </div>
                                            )}

                                            {point.user_suggested_solutions?.length > 0 && (
                                                <div className="reddit-print-content-block">
                                                    <PrintLabel>User suggestions</PrintLabel>
                                                    <ul>
                                                        {point.user_suggested_solutions.map((item, i) => (
                                                            <li key={i}>{item}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {point.system_actions?.length > 0 && (
                                                <div className="reddit-print-content-block">
                                                    <PrintLabel>Recommended actions</PrintLabel>

                                                    {point.system_actions.map((action, i) => (
                                                        <div className="reddit-print-action" key={i}>
                                                            <strong>{action.action}</strong>
                                                            {action.how && <p><b>How:</b> {action.how}</p>}
                                                            {action.why && <p><b>Why:</b> {action.why}</p>}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </PrintCard>
                                    ))}
                                </div>
                            )}

                            {theme.user_signals?.length > 0 && (
                                <div className="reddit-print-subsection">
                                    <PrintLabel>
                                        User signals ({theme.user_signals.length})
                                    </PrintLabel>

                                    {theme.user_signals.map((signal, i) => (
                                        <div className="reddit-print-quote" key={i}>
                                            <p>“{signal.text}”</p>
                                            <div className="reddit-print-source-meta">
                                                {signal.source && <span>{signal.source}</span>}
                                                {signal.author && <span>— {signal.author}</span>}
                                            </div>
                                            {signal.tags?.length > 0 && (
                                                <div className="reddit-print-tags">
                                                    {signal.tags.map((tag, ti) => (
                                                        <span key={ti}>{tag}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </section>

            {/* Action plan */}
            <section className="reddit-print-section">
                <SectionTitle
                    number="03"
                    title="Recommended Action Plan"
                    description="Suggested next steps based on the patterns and issues found in the discussions."
                />

                {actions.length === 0 ? (
                    <p className="reddit-print-empty">No actionable next steps found.</p>
                ) : (
                    actions.map((action, i) => (
                        <PrintCard className="reddit-print-next-step" key={i}>
                            <div className="reddit-print-step-heading">
                                <span>{String(i + 1).padStart(2, "0")}</span>
                                <h3>{action.step || action.action || action.title || "Recommended action"}</h3>
                            </div>

                            <div className="reddit-print-tags">
                                {action.priority != null && (
                                    <span>Priority: {action.priority}</span>
                                )}
                                {action.effort && <span>Effort: {action.effort}</span>}
                                {action.quick_win != null && (
                                    <span>{action.quick_win ? "Quick win" : "Longer-term action"}</span>
                                )}
                            </div>

                            {action.how && (
                                <div className="reddit-print-content-block">
                                    <PrintLabel>How to implement</PrintLabel>
                                    <p>{action.how}</p>
                                </div>
                            )}

                            {action.impact && (
                                <div className="reddit-print-content-block">
                                    <PrintLabel>Expected impact</PrintLabel>
                                    <p>{action.impact}</p>
                                </div>
                            )}

                            {(action.rationale || action.why) && (
                                <div className="reddit-print-content-block">
                                    <PrintLabel>Rationale</PrintLabel>
                                    <p>{action.rationale || action.why}</p>
                                </div>
                            )}

                            {action.reddit_source && (
                                <div className="reddit-print-content-block">
                                    <PrintLabel>Reddit source insight</PrintLabel>
                                    <p>{action.reddit_source}</p>
                                </div>
                            )}
                        </PrintCard>
                    ))
                )}
            </section>

            {/* Market signals */}
            <section className="reddit-print-section">
                <SectionTitle
                    number="04"
                    title="Market Signals"
                    description="Emerging topics, brands and audience signals observed in the dataset."
                />

                {[
                    { label: "Emerging topics", items: marketSignals.emerging_topics },
                    { label: "Brands mentioned", items: marketSignals.brands_mentioned },
                    { label: "Geographic signals", items: marketSignals.geographic_signals },
                    { label: "Demographic signals", items: marketSignals.demographic_signals },
                ].map(({ label, items }) => (
                    <PrintCard key={label} className="reddit-print-signal-card">
                        <PrintLabel>{label}</PrintLabel>
                        {items?.length ? (
                            <div className="reddit-print-tags">
                                {items.map((item, i) => (
                                    <span key={i}>{item}</span>
                                ))}
                            </div>
                        ) : (
                            <p className="reddit-print-muted">No signals identified.</p>
                        )}
                    </PrintCard>
                ))}
            </section>

            {/* Sources */}
            <section className="reddit-print-section">
                <SectionTitle
                    number="05"
                    title="Analyzed Reddit Sources"
                    description={`${sources.length} posts included in this analysis.`}
                />

                {sources.length === 0 ? (
                    <p className="reddit-print-empty">No source posts available.</p>
                ) : (
                    sources.map((source, i) => (
                        <PrintCard className="reddit-print-source" key={source.id || i}>
                            <h3>{source.title || "Untitled Reddit post"}</h3>

                            <div className="reddit-print-source-meta">
                                {source.subreddit && <span>r/{String(source.subreddit).replace(/^r\//, "")}</span>}
                                {source.score != null && <span>↑ {source.score}</span>}
                                {source.num_comments != null && <span>{source.num_comments} comments</span>}
                                {source.created_utc && (
                                    <span>{formatDate(Number(source.created_utc) * 1000)}</span>
                                )}
                            </div>

                            {source.selftext && (
                                <p className="reddit-print-paragraph">
                                    {source.selftext}
                                </p>
                            )}

                            {source.url && (
                                <p className="reddit-print-url">{source.url}</p>
                            )}
                        </PrintCard>
                    ))
                )}
            </section>

            {/* Metadata */}
            <section className="reddit-print-section">
                <SectionTitle
                    number="06"
                    title="Analysis Metadata"
                    description="Technical details and limitations of the analysis."
                />

                <PrintCard className="reddit-print-meta">
                    {[
                        ["Model", meta.model],
                        ["Confidence", meta.confidence],
                        ["Date range", meta.date_range],
                        ["Total posts", meta.total_posts],
                        ["Total comments", meta.total_comments],
                        ["Subreddit rank", meta.subreddit_rank != null ? `#${meta.subreddit_rank}` : null],
                        ["Analyzed at", formatDate(summary.analyzed_at)],
                        ["Updated at", formatDate(summary.updated_at)],
                    ].filter(([, value]) => value != null).map(([label, value]) => (
                        <div key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                        </div>
                    ))}

                    {meta.caveats && (
                        <div className="reddit-print-caveat">
                            <span>Analysis caveats</span>
                            <p>{meta.caveats}</p>
                        </div>
                    )}
                </PrintCard>
            </section>

            <footer className="reddit-print-footer">
                <strong>ProblemPulse</strong>
                <span>AI-powered problem discovery and market intelligence</span>
                <span>Generated on {formatDate(new Date())}</span>
            </footer>
        </div>
    );
};

export default PrintableRedditReport;
