// Copyright (c) Meta Platforms, Inc. and affiliates.

import {Card} from '@nagadesign/core/Card';
import {VStack} from '@nagadesign/core/Stack';
import {Text} from '@nagadesign/core/Text';
import {Heading} from '@nagadesign/core/Text';
import {StatusDot} from '@nagadesign/core/StatusDot';
import {Badge} from '@nagadesign/core/Badge';
import {Button} from '@nagadesign/core/Button';
import {Divider} from '@nagadesign/core/Divider';
import type {UniversalScore} from './types';
import {
  ALL_DIMENSIONS,
  DIMENSION_LABELS,
  computeOverall,
  scoreToStatusVariant,
} from './utils';
import './report.css';

function ScoreItem({label, score}: {label: string; score: number}) {
  return (
    <div className="report-promptDetail-scoreItem">
      <StatusDot
        variant={scoreToStatusVariant(score)}
        label={`${label}: ${score}`}
        size="sm"
      />
      <Text type="supporting">
        {label} {score}
      </Text>
    </div>
  );
}

function ScoreSummary({label, score}: {label: string; score: UniversalScore}) {
  return (
    <div className="report-promptDetail-scoreBlock">
      <VStack gap={2}>
        <Text type="label">{label}</Text>
        <div className="report-promptDetail-scoreGrid">
          {ALL_DIMENSIONS.filter(dim => score[dim] != null).map(dim => (
            <ScoreItem
              key={dim}
              label={DIMENSION_LABELS[dim]}
              score={score[dim]?.score ?? 0}
            />
          ))}
          <ScoreItem label="Overall" score={computeOverall(score)} />
        </div>
      </VStack>
    </div>
  );
}

function Findings({score}: {score: UniversalScore}) {
  const allFindings = ALL_DIMENSIONS.filter(dim => score[dim] != null).flatMap(
    dim =>
      (score[dim]?.findings ?? []).map(f => ({
        dimension: DIMENSION_LABELS[dim],
        ...f,
      })),
  );

  if (allFindings.length === 0) {
    return <Text type="supporting">No issues found.</Text>;
  }

  return (
    <div className="report-promptDetail-findingsGrid">
      {allFindings.map((f, i) => (
        <>
          <Badge
            key={`badge-${i}`}
            variant={
              f.severity === 'critical'
                ? 'error'
                : f.severity === 'moderate'
                  ? 'warning'
                  : 'neutral'
            }
            label={f.severity ?? 'info'}
          />
          <Text key={`text-${i}`} type="body">
            <strong>{f.dimension}</strong> — {f.detail}
          </Text>
        </>
      ))}
    </div>
  );
}

interface PromptDetailCardProps {
  promptId: string;
  /** The actual prompt text shown to the agent */
  promptText?: string;
  nagaScore?: UniversalScore;
  baselineScore?: UniversalScore;
  htmlScore?: UniversalScore;
  nagaTailwindScore?: UniversalScore;
  hasXdsCode: boolean;
  hasBaselineCode: boolean;
  hasHtmlCode: boolean;
  hasXdsTailwindCode: boolean;
  onViewCode: (
    target: 'naga' | 'baseline' | 'html' | 'naga-tailwind',
  ) => void;
  /** Relative preview URLs keyed by target (e.g. { naga: "previews/sd-1/naga.html" }) */
  previewUrls?: Record<string, string>;
}

export function PromptDetailCard({
  promptId,
  promptText,
  nagaScore,
  baselineScore,
  htmlScore,
  nagaTailwindScore,
  hasXdsCode,
  hasBaselineCode,
  hasHtmlCode,
  hasXdsTailwindCode,
  onViewCode,
  previewUrls,
}: PromptDetailCardProps) {
  const hasAnyPreview =
    previewUrls?.naga ||
    previewUrls?.baseline ||
    previewUrls?.html ||
    previewUrls?.['naga-tailwind'];
  const hasAnyCode =
    hasXdsCode || hasBaselineCode || hasHtmlCode || hasXdsTailwindCode;

  // Count how many score blocks we have
  const scoreCount = [
    nagaScore,
    baselineScore,
    htmlScore,
    nagaTailwindScore,
  ].filter(Boolean).length;
  const scoresClassName =
    scoreCount >= 4
      ? 'report-promptDetail-scoresRow4'
      : scoreCount === 3
        ? 'report-promptDetail-scoresRow3'
        : scoreCount === 2
          ? 'report-promptDetail-scoresRow'
          : 'report-promptDetail-scoresRowSingle';

  return (
    <Card>
      <div className="report-promptDetail-card">
        <VStack gap={3}>
          {/* Header: prompt ID, prompt text, and buttons */}
          <div className="report-promptDetail-header">
            <Heading level={4}>{promptId}</Heading>
            {promptText && (
              <Text type="body" className="report-promptDetail-promptText">
                {promptText}
              </Text>
            )}
            {(hasAnyPreview || hasAnyCode) && (
              <div className="report-promptDetail-buttonRow">
                {previewUrls?.naga && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => window.open(previewUrls.naga, '_blank')}
                    label="Naga Preview"
                  />
                )}
                {previewUrls?.baseline && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => window.open(previewUrls.baseline, '_blank')}
                    label="Baseline Preview"
                  />
                )}
                {previewUrls?.html && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => window.open(previewUrls.html, '_blank')}
                    label="HTML Preview"
                  />
                )}
                {previewUrls?.['naga-tailwind'] && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      window.open(previewUrls['naga-tailwind'], '_blank')
                    }
                    label="Naga+TW Preview"
                  />
                )}
                {hasXdsCode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewCode('naga')}
                    label="Naga Code"
                  />
                )}
                {hasBaselineCode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewCode('baseline')}
                    label="Baseline Code"
                  />
                )}
                {hasHtmlCode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewCode('html')}
                    label="HTML Code"
                  />
                )}
                {hasXdsTailwindCode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewCode('naga-tailwind')}
                    label="Naga+TW Code"
                  />
                )}
              </div>
            )}
          </div>

          {/* Score summaries in constrained grid */}
          {(nagaScore ||
            baselineScore ||
            htmlScore ||
            nagaTailwindScore) && (
            <div className={scoresClassName}>
              {nagaScore && (
                <ScoreSummary label="Naga" score={nagaScore} />
              )}
              {baselineScore && (
                <ScoreSummary label="Baseline" score={baselineScore} />
              )}
              {htmlScore && <ScoreSummary label="HTML" score={htmlScore} />}
              {nagaTailwindScore && (
                <ScoreSummary label="Naga+TW" score={nagaTailwindScore} />
              )}
            </div>
          )}

          {/* Findings */}
          {nagaScore && (
            <>
              <Divider />
              <div className="report-promptDetail-section">
                <div className="report-promptDetail-sectionLabel">
                  <Text type="label">Naga Findings</Text>
                </div>
                <Findings score={nagaScore} />
              </div>
            </>
          )}

          {baselineScore && (
            <>
              <Divider />
              <div className="report-promptDetail-section">
                <div className="report-promptDetail-sectionLabel">
                  <Text type="label">Baseline Findings</Text>
                </div>
                <Findings score={baselineScore} />
              </div>
            </>
          )}

          {htmlScore && (
            <>
              <Divider />
              <div className="report-promptDetail-section">
                <div className="report-promptDetail-sectionLabel">
                  <Text type="label">HTML Findings</Text>
                </div>
                <Findings score={htmlScore} />
              </div>
            </>
          )}

          {nagaTailwindScore && (
            <>
              <Divider />
              <div className="report-promptDetail-section">
                <div className="report-promptDetail-sectionLabel">
                  <Text type="label">Naga+TW Findings</Text>
                </div>
                <Findings score={nagaTailwindScore} />
              </div>
            </>
          )}
        </VStack>
      </div>
    </Card>
  );
}
