import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { auditScheme, formatRatio, type PairResult } from '@/nura/theme/contrast';
import { SCHEME_IDS, SCHEMES, type SchemeId } from '@/nura/theme/schemes';
import { Button, Muted, SectionLabel } from './ui';

/** "Aa" in the real colours of the pair, so you can see what the number means. */
function Sample({ fg, bg }: { fg: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg }} className="h-10 w-12 items-center justify-center rounded-lg border border-nura-outline-var">
      <Text style={{ color: fg }} className="font-manrope-bold text-[16px]">
        Aa
      </Text>
    </View>
  );
}

function PairRow({ pair }: { pair: PairResult }) {
  const status = pair.pass ? 'Pass' : pair.kind === 'advice' ? 'Advice' : 'Fail';
  const statusClass = pair.pass
    ? 'border-nura-primary text-nura-primary'
    : pair.kind === 'advice'
      ? 'border-nura-outline text-nura-on-surface-var'
      : 'border-nura-error text-nura-error';

  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-nura-outline-var bg-nura-surface px-3 py-2">
      <Sample fg={pair.fgHex} bg={pair.bgHex} />
      <View className="flex-1 gap-0.5">
        <Text className="font-manrope-semibold text-[13px] text-nura-on-surface">{pair.label}</Text>
        <Muted>
          {formatRatio(pair.ratio)} · needs {pair.needed}
          {pair.aaa ? ' · AAA' : ''}
        </Muted>
        {pair.suggestion && <Muted>Try {pair.suggestion} instead of {pair.fgHex}</Muted>}
      </View>
      {pair.suggestion && <Sample fg={pair.suggestion} bg={pair.bgHex} />}
      <Text className={`rounded-md border px-1.5 py-0.5 font-manrope-semibold text-[11px] ${statusClass}`}>{status}</Text>
    </View>
  );
}

/** Live WCAG contrast check of the active colour scheme, plus a score for every scheme. */
export function ContrastCheck({ schemeId }: { schemeId: SchemeId }) {
  const [showAll, setShowAll] = useState(false);
  const all = useMemo(() => SCHEME_IDS.map((id) => auditScheme(SCHEMES[id])), []);
  const result = all.find((r) => r.scheme.id === schemeId)!;
  const problems = [...result.failed, ...result.warnings];

  return (
    <View className="gap-2">
      <SectionLabel>Contrast check (WCAG AA)</SectionLabel>
      <View className="flex-row flex-wrap gap-1.5">
        {all.map((r) => (
          <Text
            key={r.scheme.id}
            className={`rounded-md px-2 py-1 font-manrope-medium text-[11px] ${
              r.scheme.id === schemeId ? 'bg-nura-primary-container text-nura-on-primary-container' : 'bg-nura-container text-nura-on-surface-var'
            }`}>
            {r.scheme.label.split(' · ')[0]} {r.passed}/{r.pairs.length}
            {r.failed.length ? ' ✕' : ' ✓'}
          </Text>
        ))}
      </View>
      <Muted>
        {result.passed} of {result.pairs.length} colour pairs pass
        {result.failed.length ? `, ${result.failed.length} fail` : ''}
        {result.warnings.length ? `, ${result.warnings.length} below advice` : ''}.
      </Muted>
      {(showAll ? result.pairs : problems).map((p) => (
        <PairRow key={p.label} pair={p} />
      ))}
      <Button variant="secondary" size="small" onPress={() => setShowAll((s) => !s)}>
        {showAll ? 'Show only problems' : `Show all ${result.pairs.length} pairs`}
      </Button>
    </View>
  );
}
