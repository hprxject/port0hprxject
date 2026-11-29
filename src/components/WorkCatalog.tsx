'use client'

import { useState } from 'react'
import type { ProjectWithIndex } from '@/lib/content'
import { CatalogTable } from './CatalogTable'

interface WorkCatalogProps {
  projects: ProjectWithIndex[]
  categories: string[]
}

export function WorkCatalog({ projects, categories }: WorkCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  const filteredProjects =
    selectedCategory === 'ALL'
      ? projects
      : projects.filter(
          (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
        )

  return (
    <div className="work-catalog-container">
      {/* ── Category Filter (Clear Sharp-Edged Buttons) ── */}
      <nav
        aria-label="Filter kategori project"
        className="work-filter-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-2)',
          paddingBottom: 'var(--space-6)',
          marginBottom: 'var(--space-6)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <span
          className="label"
          style={{
            fontSize: 'var(--text-xs)',
            opacity: 0.45,
            marginRight: 'var(--space-2)',
          }}
        >
          FILTER //
        </span>

        {/* 'ALL' option */}
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL')}
          className="work-filter-btn label"
          style={{
            minHeight: 44,
            padding: '0 var(--space-4)',
            border: `1px solid ${selectedCategory === 'ALL' ? 'var(--ink)' : 'var(--line)'}`,
            backgroundColor: selectedCategory === 'ALL' ? 'var(--ink)' : 'transparent',
            color: selectedCategory === 'ALL' ? '#FFFFFF' : 'var(--fg)',
            borderRadius: 0,
            letterSpacing: '0.14em',
            fontSize: 'var(--text-xs)',
            cursor: 'pointer',
          }}
          aria-pressed={selectedCategory === 'ALL'}
        >
          ALL ({projects.length})
        </button>

        {/* Individual categories */}
        {categories.map((cat) => {
          const count = projects.filter(
            (p) => p.category.toLowerCase() === cat.toLowerCase()
          ).length
          const isSelected = selectedCategory === cat

          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className="work-filter-btn label"
              style={{
                minHeight: 44,
                padding: '0 var(--space-4)',
                border: `1px solid ${isSelected ? 'var(--ink)' : 'var(--line)'}`,
                backgroundColor: isSelected ? 'var(--ink)' : 'transparent',
                color: isSelected ? '#FFFFFF' : 'var(--fg)',
                borderRadius: 0,
                letterSpacing: '0.14em',
                fontSize: 'var(--text-xs)',
                cursor: 'pointer',
              }}
              aria-pressed={isSelected}
            >
              {cat.toUpperCase()} ({count})
            </button>
          )
        })}
      </nav>

      {/* ── Table Results ── */}
      {filteredProjects.length > 0 ? (
        <CatalogTable projects={filteredProjects} compact={false} />
      ) : (
        <div
          style={{
            padding: 'var(--space-16) 0',
            textAlign: 'center',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <p className="label" style={{ opacity: 0.5 }}>
            NO ARCHIVE ENTRIES FOUND IN THIS CATEGORY.
          </p>
        </div>
      )}
    </div>
  )
}
