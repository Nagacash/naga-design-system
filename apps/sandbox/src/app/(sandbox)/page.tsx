// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file Searchable home catalog for the Naga sandbox.
 * @input The central sandbox category registry and shared project cards.
 * @output A searchable, category-filtered catalog of non-template pages.
 * @position Root page for discovering sandbox projects and tools.
 */

'use client';

import {useState, useMemo} from 'react';
import * as stylex from '@stylexjs/stylex';
import {Text, Heading} from '@nagadesign/core/Text';
import {Layout, LayoutHeader, LayoutContent} from '@nagadesign/core/Layout';
import {TextInput} from '@nagadesign/core/TextInput';
import {ToggleButton, ToggleButtonGroup} from '@nagadesign/core/ToggleButton';
import {Grid} from '@nagadesign/core/Grid';
import {VStack} from '@nagadesign/core/Stack';
import {Divider} from '@nagadesign/core/Divider';
import {spacingVars} from '@nagadesign/core/theme/tokens.stylex';
import {categories} from '../sandboxPages';
import {ProjectCard} from '../ProjectCard';
import {SearchIcon} from '../icons';

const homeCategories = categories.filter(
  category => category.slug !== 'templates',
);

const CATEGORY_FILTERS = ['All', ...homeCategories.map(c => c.label)];

const allPages = homeCategories.flatMap(c =>
  c.pages.map(p => ({...p, category: c.label})),
);

const styles = stylex.create({
  emptyState: {
    padding: spacingVars['--spacing-12'],
    textAlign: 'center',
  },
  hideOnSmall: {
    display: {
      default: 'none',
      '@media (min-width: 840px)': 'block',
    },
  },
  hideOnLarge: {
    display: {
      default: 'block',
      '@media (min-width: 840px)': 'none',
    },
  },
});

export default function Home() {
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let items =
      activeTab === 'All'
        ? allPages
        : allPages.filter(p => p.category === activeTab);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    return items;
  }, [activeTab, search]);

  const groupedSections = useMemo(() => {
    if (activeTab !== 'All') {
      return null;
    }
    const map = new Map<string, typeof allPages>();
    for (const page of filtered) {
      let items = map.get(page.category);
      if (items == null) {
        items = [];
        map.set(page.category, items);
      }
      items.push(page);
    }
    return homeCategories
      .filter(c => map.has(c.label))
      .map(c => ({category: c.label, pages: map.get(c.label) ?? []}));
  }, [activeTab, filtered]);

  return (
    <Layout
      header={
        <LayoutHeader hasDivider padding={6}>
          <Heading level={1}>Naga Sandbox</Heading>
        </LayoutHeader>
      }
      content={
        <LayoutContent padding={6}>
          <VStack gap={6}>
            <VStack gap={4}>
              <TextInput
                label="Search"
                isLabelHidden
                placeholder="Search..."
                value={search}
                onChange={setSearch}
                startIcon={SearchIcon}
                size="lg"
              />
              <ToggleButtonGroup
                label="Filter by category"
                value={activeTab}
                onChange={v => setActiveTab(v ?? 'All')}>
                {CATEGORY_FILTERS.map(cat => (
                  <ToggleButton key={cat} label={cat} value={cat} size="lg" />
                ))}
              </ToggleButtonGroup>
            </VStack>

            {filtered.length === 0 ? (
              <div {...stylex.props(styles.emptyState)}>
                <Text type="supporting" color="secondary">
                  No results found.
                </Text>
              </div>
            ) : groupedSections != null ? (
              <VStack gap={6}>
                {groupedSections.flatMap(section => [
                  <Divider key={`d-${section.category}`} />,
                  <VStack gap={6} key={section.category}>
                    <Heading level={2}>{section.category}</Heading>
                    <Grid columns={{minWidth: 320}} gap={4}>
                      {section.pages.map(page => (
                        <ProjectCard key={page.href} page={page} />
                      ))}
                    </Grid>
                  </VStack>,
                ])}
              </VStack>
            ) : (
              <Grid columns={{minWidth: 320}} gap={4}>
                {filtered.map(page => (
                  <ProjectCard key={page.href} page={page} />
                ))}
              </Grid>
            )}
          </VStack>
        </LayoutContent>
      }
    />
  );
}
