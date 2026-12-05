// Copyright (c) Meta Platforms, Inc. and affiliates.

import {Card} from '@nagadesign/core/Card';
import {VStack} from '@nagadesign/core/Stack';
import {Text} from '@nagadesign/core/Text';
import {Heading} from '@nagadesign/core/Text';
import {Badge} from '@nagadesign/core/Badge';
import {Table} from '@nagadesign/core/Table';
import type {TableColumn} from '@nagadesign/core/Table';
import type {
  UniversalComparison,
  UniversalDimension,
  CostMetrics,
} from './types';
import {
  ALL_DIMENSIONS,
  CODE_DIMENSIONS,
  DIMENSION_LABELS,
  formatScore,
} from './utils';
import './report.css';

type WinnerType = 'naga' | 'naga-tailwind' | 'baseline' | 'html' | 'tie';

interface CompareViewProps {
  comparison: UniversalComparison;
}

interface DimRow extends Record<string, unknown> {
  id: string;
  dimension: string;
  nagaScore: number;
  baselineScore: number;
  htmlScore?: number;
  nagaTailwindScore?: number;
  delta: number;
  winner: string;
}

interface CatRow extends Record<string, unknown> {
  id: string;
  category: string;
  nagaOverall: number;
  baselineOverall: number;
  htmlOverall?: number;
  nagaTailwindOverall?: number;
  delta: number;
}

interface CostRow extends Record<string, unknown> {
  id: string;
  metric: string;
  naga: string;
  baseline: string;
  html?: string;
  nagaTailwind?: string;
  winner: string;
}

function costWinner(
  nagaVal: number,
  baseVal: number,
  lowerIsBetter: boolean,
  htmlVal?: number,
  twVal?: number,
): WinnerType {
  const entries: [WinnerType, number][] = [
    ['naga', nagaVal],
    ['baseline', baseVal],
  ];
  if (htmlVal != null) {
    entries.push(['html', htmlVal]);
  }
  if (twVal != null) {
    entries.push(['naga-tailwind', twVal]);
  }

  const best = lowerIsBetter
    ? Math.min(...entries.map(([, v]) => v))
    : Math.max(...entries.map(([, v]) => v));
  const atBest = entries.filter(([, v]) => v === best);
  if (atBest.length > 1) {
    return 'tie';
  }
  return atBest[0][0];
}

function winnerBadgeVariant(
  w: string,
): 'success' | 'error' | 'warning' | 'neutral' | 'info' {
  switch (w) {
    case 'naga':
      return 'success';
    case 'baseline':
      return 'error';
    case 'html':
      return 'warning';
    case 'naga-tailwind':
      return 'info';
    default:
      return 'neutral';
  }
}

function winnerLabel(w: string): string {
  switch (w) {
    case 'naga':
      return 'Naga';
    case 'baseline':
      return 'Baseline';
    case 'html':
      return 'HTML';
    case 'naga-tailwind':
      return 'Naga+TW';
    default:
      return 'Tie';
  }
}

function deltaClassName(delta: number): string {
  if (delta > 0) {
    return 'report-color-positive';
  }
  if (delta < 0) {
    return 'report-color-negative';
  }
  return 'report-color-neutral';
}

function CostComparisonSection({
  nagaCost,
  baselineCost,
  htmlCost,
  nagaTailwindCost,
}: {
  nagaCost: CostMetrics;
  baselineCost: CostMetrics;
  htmlCost?: CostMetrics;
  nagaTailwindCost?: CostMetrics;
}) {
  const isThreeWay = !!htmlCost;
  const isFourWay = !!nagaTailwindCost;
  const hasDuration =
    nagaCost.avgDurationMs > 0 || baselineCost.avgDurationMs > 0;

  const costData: CostRow[] = [
    ...(hasDuration
      ? [
          {
            id: 'duration',
            metric: 'Avg Duration',
            naga: `${(nagaCost.avgDurationMs / 1000).toFixed(1)}s`,
            baseline: `${(baselineCost.avgDurationMs / 1000).toFixed(1)}s`,
            ...(isThreeWay
              ? {html: `${((htmlCost?.avgDurationMs ?? 0) / 1000).toFixed(1)}s`}
              : {}),
            ...(isFourWay
              ? {
                  nagaTailwind: `${((nagaTailwindCost?.avgDurationMs ?? 0) / 1000).toFixed(1)}s`,
                }
              : {}),
            winner: costWinner(
              nagaCost.avgDurationMs,
              baselineCost.avgDurationMs,
              true,
              htmlCost?.avgDurationMs,
              nagaTailwindCost?.avgDurationMs,
            ),
          },
        ]
      : []),
    {
      id: 'input-tokens',
      metric: 'Input Tokens',
      naga: `~${nagaCost.estimatedInputTokens.toLocaleString()}`,
      baseline: `~${baselineCost.estimatedInputTokens.toLocaleString()}`,
      ...(isThreeWay
        ? {html: `~${htmlCost?.estimatedInputTokens.toLocaleString()}`}
        : {}),
      ...(isFourWay
        ? {
            nagaTailwind: `~${nagaTailwindCost?.estimatedInputTokens.toLocaleString()}`,
          }
        : {}),
      winner: costWinner(
        nagaCost.estimatedInputTokens,
        baselineCost.estimatedInputTokens,
        true,
        htmlCost?.estimatedInputTokens,
        nagaTailwindCost?.estimatedInputTokens,
      ),
    },
    {
      id: 'output-tokens',
      metric: 'Output Tokens',
      naga: `~${nagaCost.estimatedOutputTokens.toLocaleString()}`,
      baseline: `~${baselineCost.estimatedOutputTokens.toLocaleString()}`,
      ...(isThreeWay
        ? {html: `~${htmlCost?.estimatedOutputTokens.toLocaleString()}`}
        : {}),
      ...(isFourWay
        ? {
            nagaTailwind: `~${nagaTailwindCost?.estimatedOutputTokens.toLocaleString()}`,
          }
        : {}),
      winner: costWinner(
        nagaCost.estimatedOutputTokens,
        baselineCost.estimatedOutputTokens,
        true,
        htmlCost?.estimatedOutputTokens,
        nagaTailwindCost?.estimatedOutputTokens,
      ),
    },
    {
      id: 'total-tokens',
      metric: 'Total Tokens',
      naga: `~${(nagaCost.estimatedInputTokens + nagaCost.estimatedOutputTokens).toLocaleString()}`,
      baseline: `~${(baselineCost.estimatedInputTokens + baselineCost.estimatedOutputTokens).toLocaleString()}`,
      ...(isThreeWay
        ? {
            html: `~${((htmlCost?.estimatedInputTokens ?? 0) + (htmlCost?.estimatedOutputTokens ?? 0)).toLocaleString()}`,
          }
        : {}),
      ...(isFourWay
        ? {
            nagaTailwind: `~${((nagaTailwindCost?.estimatedInputTokens ?? 0) + (nagaTailwindCost?.estimatedOutputTokens ?? 0)).toLocaleString()}`,
          }
        : {}),
      winner: costWinner(
        nagaCost.estimatedInputTokens + nagaCost.estimatedOutputTokens,
        baselineCost.estimatedInputTokens + baselineCost.estimatedOutputTokens,
        true,
        htmlCost
          ? htmlCost.estimatedInputTokens + htmlCost.estimatedOutputTokens
          : undefined,
        nagaTailwindCost
          ? nagaTailwindCost.estimatedInputTokens +
              nagaTailwindCost.estimatedOutputTokens
          : undefined,
      ),
    },
    {
      id: 'output-lines',
      metric: 'Avg Output Lines',
      naga: String(nagaCost.avgOutputLines),
      baseline: String(baselineCost.avgOutputLines),
      ...(isThreeWay ? {html: String(htmlCost?.avgOutputLines)} : {}),
      ...(isFourWay
        ? {nagaTailwind: String(nagaTailwindCost?.avgOutputLines)}
        : {}),
      winner: costWinner(
        nagaCost.avgOutputLines,
        baselineCost.avgOutputLines,
        true,
        htmlCost?.avgOutputLines,
        nagaTailwindCost?.avgOutputLines,
      ),
    },
    {
      id: 'docs-read',
      metric: 'Avg Docs Read',
      naga: String(nagaCost.avgDocsRead),
      baseline: String(baselineCost.avgDocsRead),
      ...(isThreeWay ? {html: String(htmlCost?.avgDocsRead)} : {}),
      ...(isFourWay
        ? {nagaTailwind: String(nagaTailwindCost?.avgDocsRead)}
        : {}),
      winner: 'tie', // not inherently better or worse
    },
  ];

  const costColumns: TableColumn<CostRow>[] = [
    {key: 'metric', header: 'Metric'},
    {
      key: 'naga',
      header: 'Naga',
      renderCell: row => <Text type="body">{row.naga}</Text>,
    },
    {
      key: 'baseline',
      header: 'Baseline',
      renderCell: row => <Text type="body">{row.baseline}</Text>,
    },
    ...(isThreeWay
      ? [
          {
            key: 'html' as const,
            header: 'HTML',
            renderCell: (row: CostRow) => (
              <Text type="body">{row.html ?? '—'}</Text>
            ),
          } satisfies TableColumn<CostRow>,
        ]
      : []),
    ...(isFourWay
      ? [
          {
            key: 'nagaTailwind' as const,
            header: 'Naga+TW',
            renderCell: (row: CostRow) => (
              <Text type="body">{row.nagaTailwind ?? '—'}</Text>
            ),
          } satisfies TableColumn<CostRow>,
        ]
      : []),
    {
      key: 'winner',
      header: 'Lower Cost',
      renderCell: row => (
        <Badge
          variant={winnerBadgeVariant(row.winner)}
          label={row.winner === 'tie' ? '—' : winnerLabel(row.winner)}
        />
      ),
    },
  ];

  return (
    <Table<CostRow>
      data={costData}
      columns={costColumns}
      idKey="id"
      density="balanced"
      dividers="rows"
    />
  );
}

export function CompareView({comparison}: CompareViewProps) {
  const {naga, baseline, html, nagaTailwind, winners} = comparison;
  const isThreeWay = !!html;
  const isFourWay = !!nagaTailwind;

  let nagaWins = 0;
  let baselineWins = 0;
  let htmlWins = 0;
  let nagaTailwindWins = 0;
  let ties = 0;
  for (const dim of ALL_DIMENSIONS) {
    const w = winners[dim];
    if (w === 'naga') {
      nagaWins++;
    } else if (w === 'baseline') {
      baselineWins++;
    } else if (w === 'html') {
      htmlWins++;
    } else if (w === 'naga-tailwind') {
      nagaTailwindWins++;
    } else {
      ties++;
    }
  }

  const dimData: DimRow[] = ALL_DIMENSIONS.filter(
    dim => naga.averages[dim] != null || baseline.averages[dim] != null,
  ).map(dim => ({
    id: dim,
    dimension: DIMENSION_LABELS[dim],
    nagaScore: naga.averages[dim] ?? 0,
    baselineScore: baseline.averages[dim] ?? 0,
    ...(isThreeWay ? {htmlScore: html?.averages[dim] ?? 0} : {}),
    ...(isFourWay
      ? {nagaTailwindScore: nagaTailwind?.averages[dim] ?? 0}
      : {}),
    delta: (naga.averages[dim] ?? 0) - (baseline.averages[dim] ?? 0),
    winner: winners[dim],
  }));

  const dimColumns: TableColumn<DimRow>[] = [
    {key: 'dimension', header: 'Dimension'},
    {
      key: 'nagaScore',
      header: 'Naga',
      renderCell: row => (
        <Text type="body">{formatScore(row.nagaScore)}</Text>
      ),
    },
    {
      key: 'baselineScore',
      header: 'Baseline',
      renderCell: row => (
        <Text type="body">{formatScore(row.baselineScore)}</Text>
      ),
    },
    ...(isThreeWay
      ? [
          {
            key: 'htmlScore' as const,
            header: 'HTML',
            renderCell: (row: DimRow) => (
              <Text type="body">
                {row.htmlScore != null ? formatScore(row.htmlScore) : '—'}
              </Text>
            ),
          } satisfies TableColumn<DimRow>,
        ]
      : []),
    ...(isFourWay
      ? [
          {
            key: 'nagaTailwindScore' as const,
            header: 'Naga+TW',
            renderCell: (row: DimRow) => (
              <Text type="body">
                {row.nagaTailwindScore != null
                  ? formatScore(row.nagaTailwindScore)
                  : '—'}
              </Text>
            ),
          } satisfies TableColumn<DimRow>,
        ]
      : []),
    {
      key: 'delta',
      header: 'Delta (Naga−Base)',
      renderCell: row => (
        <Text type="body" className={deltaClassName(row.delta)}>
          {row.delta > 0 ? '+' : ''}
          {formatScore(row.delta)}
        </Text>
      ),
    },
    {
      key: 'winner',
      header: 'Winner',
      renderCell: row => (
        <Badge
          variant={winnerBadgeVariant(row.winner)}
          label={winnerLabel(row.winner)}
        />
      ),
    },
  ];

  const allCategories = new Set([
    ...Object.keys(naga.byCategory),
    ...Object.keys(baseline.byCategory),
    ...(html ? Object.keys(html.byCategory) : []),
    ...(nagaTailwind ? Object.keys(nagaTailwind.byCategory) : []),
  ]);

  const catData: CatRow[] = [...allCategories].map(cat => {
    const nagaCat = naga.byCategory[cat] ?? {};
    const baseCat = baseline.byCategory[cat] ?? {};
    const htmlInit = {};
    const htmlCat =
      html?.byCategory[cat] ?? (htmlInit as Record<UniversalDimension, number>);
    const twInit = {};
    const twCat =
      nagaTailwind?.byCategory[cat] ??
      (twInit as Record<UniversalDimension, number>);
    const nagaAvg =
      CODE_DIMENSIONS.reduce(
        (s, d) => s + ((nagaCat[d as UniversalDimension] as number) ?? 0),
        0,
      ) / CODE_DIMENSIONS.length;
    const baseAvg =
      CODE_DIMENSIONS.reduce(
        (s, d) => s + ((baseCat[d as UniversalDimension] as number) ?? 0),
        0,
      ) / CODE_DIMENSIONS.length;
    const htmlAvg = isThreeWay
      ? CODE_DIMENSIONS.reduce(
          (s, d) => s + ((htmlCat[d as UniversalDimension] as number) ?? 0),
          0,
        ) / CODE_DIMENSIONS.length
      : undefined;
    const twAvg = isFourWay
      ? CODE_DIMENSIONS.reduce(
          (s, d) => s + ((twCat[d as UniversalDimension] as number) ?? 0),
          0,
        ) / CODE_DIMENSIONS.length
      : undefined;
    return {
      id: cat,
      category: cat,
      nagaOverall: nagaAvg,
      baselineOverall: baseAvg,
      ...(htmlAvg != null ? {htmlOverall: htmlAvg} : {}),
      ...(twAvg != null ? {nagaTailwindOverall: twAvg} : {}),
      delta: nagaAvg - baseAvg,
    };
  });

  const catColumns: TableColumn<CatRow>[] = [
    {key: 'category', header: 'Category'},
    {
      key: 'nagaOverall',
      header: 'Naga',
      renderCell: row => (
        <Text type="body">{formatScore(row.nagaOverall)}</Text>
      ),
    },
    {
      key: 'baselineOverall',
      header: 'Baseline',
      renderCell: row => (
        <Text type="body">{formatScore(row.baselineOverall)}</Text>
      ),
    },
    ...(isThreeWay
      ? [
          {
            key: 'htmlOverall' as const,
            header: 'HTML',
            renderCell: (row: CatRow) => (
              <Text type="body">
                {row.htmlOverall != null ? formatScore(row.htmlOverall) : '—'}
              </Text>
            ),
          } satisfies TableColumn<CatRow>,
        ]
      : []),
    ...(isFourWay
      ? [
          {
            key: 'nagaTailwindOverall' as const,
            header: 'Naga+TW',
            renderCell: (row: CatRow) => (
              <Text type="body">
                {row.nagaTailwindOverall != null
                  ? formatScore(row.nagaTailwindOverall)
                  : '—'}
              </Text>
            ),
          } satisfies TableColumn<CatRow>,
        ]
      : []),
    {
      key: 'delta',
      header: 'Delta (Naga−Base)',
      renderCell: row => (
        <Text type="body" className={deltaClassName(row.delta)}>
          {row.delta > 0 ? '+' : ''}
          {formatScore(row.delta)}
        </Text>
      ),
    },
  ];

  // Determine grid class based on number of win cards
  const winCardCount = 2 + (isThreeWay ? 1 : 0) + (isFourWay ? 1 : 0) + 1; // targets + ties
  const summaryGridClass =
    winCardCount >= 5
      ? 'report-compare-summaryGrid5'
      : winCardCount === 4
        ? 'report-compare-summaryGrid4'
        : 'report-compare-summaryGrid';

  return (
    <VStack gap={4}>
      <div className={summaryGridClass}>
        <Card>
          <div className="report-compare-winCard">
            <VStack gap={2}>
              <Text type="label">Naga Wins</Text>
              <Heading level={2}>
                <span className="report-color-positive">{nagaWins}</span>
              </Heading>
            </VStack>
          </div>
        </Card>
        <Card>
          <div className="report-compare-winCard">
            <VStack gap={2}>
              <Text type="label">Baseline Wins</Text>
              <Heading level={2}>
                <span className="report-color-negative">{baselineWins}</span>
              </Heading>
            </VStack>
          </div>
        </Card>
        {isThreeWay && (
          <Card>
            <div className="report-compare-winCard">
              <VStack gap={2}>
                <Text type="label">HTML Wins</Text>
                <Heading level={2}>
                  <span className="report-color-warning">{htmlWins}</span>
                </Heading>
              </VStack>
            </div>
          </Card>
        )}
        {isFourWay && (
          <Card>
            <div className="report-compare-winCard">
              <VStack gap={2}>
                <Text type="label">Naga+TW Wins</Text>
                <Heading level={2}>
                  <span className="report-color-info">
                    {nagaTailwindWins}
                  </span>
                </Heading>
              </VStack>
            </div>
          </Card>
        )}
        <Card>
          <div className="report-compare-winCard">
            <VStack gap={2}>
              <Text type="label">Ties</Text>
              <Heading level={2}>
                <span className="report-color-neutral">{ties}</span>
              </Heading>
            </VStack>
          </div>
        </Card>
      </div>

      <VStack gap={3}>
        <Heading level={3}>Dimension Comparison</Heading>
        <Table<DimRow>
          data={dimData}
          columns={dimColumns}
          idKey="id"
          density="balanced"
          dividers="rows"
        />
      </VStack>

      {catData.length > 0 && (
        <VStack gap={3}>
          <Heading level={3}>Category Breakdown</Heading>
          <Table<CatRow>
            data={catData}
            columns={catColumns}
            idKey="id"
            density="balanced"
            dividers="rows"
          />
        </VStack>
      )}

      {naga.cost && baseline.cost && (
        <VStack gap={3}>
          <Heading level={3}>Cost Comparison</Heading>
          <CostComparisonSection
            nagaCost={naga.cost}
            baselineCost={baseline.cost}
            htmlCost={html?.cost}
            nagaTailwindCost={nagaTailwind?.cost}
          />
        </VStack>
      )}
    </VStack>
  );
}
