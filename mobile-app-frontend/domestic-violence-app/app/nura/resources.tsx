// Tab · Resources: emergency call + help organisations, a group card per kind of help
import { Fragment, useState } from 'react';

import { EmergencyCard, ResourceRow, TabScreen } from '@/nura/components';
import { Content, ListGroup, SectionLabel, TopBar } from '@/nura/components/ui';
import { NOT_IN_DEMO, RESOURCES } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

const KINDS = [...new Set(RESOURCES.map((r) => r.kind))];

export default function ResourcesScreen() {
  const { showToast } = useNura();
  // Only one card is open at a time: opening another closes the one that was open.
  const [open, setOpen] = useState<string | null>(null);

  return (
    <TabScreen tab="Resources">
      <TopBar title="Resources" />
      <Content>
        <EmergencyCard />
        {KINDS.map((kind) => (
          <Fragment key={kind}>
            <SectionLabel>{kind}</SectionLabel>
            <ListGroup>
              {RESOURCES.filter((r) => r.kind === kind).map((r) => (
                <ResourceRow
                  key={r.title}
                  resource={r}
                  open={open === r.title}
                  onToggle={() => setOpen(open === r.title ? null : r.title)}
                  onAction={() => showToast(NOT_IN_DEMO)}
                />
              ))}
            </ListGroup>
          </Fragment>
        ))}
      </Content>
    </TabScreen>
  );
}
