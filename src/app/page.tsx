'use client';

import { useEffect, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import type { AnalysisState } from './actions';
import { analyzePpt, initialState } from './actions';

export default function HomePage() {
  const [state, formAction] = useFormState<AnalysisState, FormData>(analyzePpt, initialState);
  const [selectedName, setSelectedName] = useState<string>('');

  useEffect(() => {
    if (state.status === 'success') {
      setSelectedName(state.deckName);
    }
  }, [state]);

  return (
    <main style={mainStyle}>
      <section style={cardStyle}>
        <header style={headerStyle}>
          <div>
            <h1 style={titleStyle}>PowerPoint Flash Summary</h1>
            <p style={subtitleStyle}>
              Upload a .pptx deck and get a concise, human-readable summary built from slide headlines and bullet points.
            </p>
          </div>
        </header>
        <form action={formAction} encType="multipart/form-data" style={formStyle}>
          <label htmlFor="deck" style={dropAreaStyle}>
            <span style={dropTitleStyle}>{selectedName || 'Drag & drop or browse a .pptx file'}</span>
            <span style={dropHintStyle}>We extract text directly on the server — nothing is stored.</span>
            <input
              id="deck"
              name="deck"
              type="file"
              accept=".pptx"
              style={{ display: 'none' }}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  setSelectedName(file.name);
                }
              }}
            />
          </label>
          <SubmitButton />
        </form>
        {state.status === 'error' && (
          <div style={errorBoxStyle} role="alert">
            {state.message}
          </div>
        )}
        {state.status === 'success' && (
          <article style={resultWrapperStyle}>
            <div style={summaryBlockStyle}>
              <h2 style={sectionTitleStyle}>Deck summary</h2>
              <ul style={listStyle}>
                {state.summaryLines.map((line) => (
                  <li key={line} style={listItemStyle}>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            {!!state.topics.length && (
              <div style={topicGroupStyle}>
                <h3 style={topicHeadingStyle}>Prominent topics</h3>
                <div style={chipContainerStyle}>
                  {state.topics.map((topic) => (
                    <span key={topic} style={chipStyle}>
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {!!state.keyInsights.length && (
              <div style={insightBlockStyle}>
                <h3 style={sectionTitleStyle}>Key observations</h3>
                <ul style={listStyle}>
                  {state.keyInsights.map((insight) => (
                    <li key={insight} style={listItemStyle}>
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div style={slideGridStyle}>
              {state.slides.map((slide) => (
                <div key={slide.index} style={slideCardStyle}>
                  <div style={slideBadgeStyle}>Slide {slide.index}</div>
                  <h4 style={slideTitleStyle}>{slide.title}</h4>
                  {slide.bullets.length ? (
                    <ul style={slideListStyle}>
                      {slide.bullets.map((bullet) => (
                        <li key={bullet} style={slideListItemStyle}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={mutedStyle}>No bullet points detected.</p>
                  )}
                </div>
              ))}
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" style={submitStyle} disabled={pending}>
      {pending ? 'Analysing…' : 'Generate summary'}
    </button>
  );
}

const mainStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '3rem 1.5rem'
};

const cardStyle: React.CSSProperties = {
  width: 'min(960px, 100%)',
  backgroundColor: '#ffffff',
  borderRadius: '24px',
  boxShadow: '0 24px 48px rgba(15, 23, 42, 0.12)',
  padding: '2.5rem 3rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '2rem'
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem'
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '2rem'
};

const subtitleStyle: React.CSSProperties = {
  margin: 0,
  color: '#6b7280',
  maxWidth: '56ch',
  lineHeight: 1.6
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
  flexWrap: 'wrap'
};

const dropAreaStyle: React.CSSProperties = {
  flexGrow: 1,
  border: '2px dashed rgba(59, 130, 246, 0.35)',
  borderRadius: '18px',
  padding: '1.5rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  cursor: 'pointer',
  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(14, 165, 233, 0.08))'
};

const dropTitleStyle: React.CSSProperties = {
  fontWeight: 600
};

const dropHintStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  color: '#64748b'
};

const submitStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
  border: 'none',
  borderRadius: '999px',
  color: '#fff',
  padding: '0.85rem 1.75rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  boxShadow: '0 12px 24px rgba(59, 130, 246, 0.32)'
};

const errorBoxStyle: React.CSSProperties = {
  backgroundColor: 'rgba(239, 68, 68, 0.08)',
  color: '#b91c1c',
  borderRadius: '16px',
  padding: '1rem 1.25rem',
  fontWeight: 500
};

const resultWrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.75rem'
};

const summaryBlockStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.08), rgba(14, 165, 233, 0.08))',
  padding: '1.75rem',
  borderRadius: '18px'
};

const sectionTitleStyle: React.CSSProperties = {
  margin: '0 0 0.75rem 0',
  fontSize: '1.25rem'
};

const listStyle: React.CSSProperties = {
  margin: 0,
  paddingLeft: '1.25rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.375rem'
};

const listItemStyle: React.CSSProperties = {
  lineHeight: 1.5,
  color: '#1f2937'
};

const topicGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem'
};

const topicHeadingStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1.1rem',
  color: '#1f2937'
};

const chipContainerStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
  flexWrap: 'wrap'
};

const chipStyle: React.CSSProperties = {
  backgroundColor: 'rgba(37, 99, 235, 0.12)',
  color: '#2563eb',
  padding: '0.35rem 0.75rem',
  borderRadius: '999px',
  fontWeight: 600,
  fontSize: '0.9rem'
};

const insightBlockStyle: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  borderRadius: '18px',
  padding: '1.5rem'
};

const slideGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '1rem'
};

const slideCardStyle: React.CSSProperties = {
  backgroundColor: '#fff',
  borderRadius: '18px',
  padding: '1.25rem',
  boxShadow: '0 12px 24px rgba(15, 23, 42, 0.08)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem'
};

const slideBadgeStyle: React.CSSProperties = {
  alignSelf: 'flex-start',
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#6366f1'
};

const slideTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1rem',
  color: '#111827'
};

const slideListStyle: React.CSSProperties = {
  margin: 0,
  paddingLeft: '1.1rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.35rem'
};

const slideListItemStyle: React.CSSProperties = {
  color: '#1f2937',
  lineHeight: 1.45
};

const mutedStyle: React.CSSProperties = {
  margin: 0,
  color: '#9ca3af'
};
