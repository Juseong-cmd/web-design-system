import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import {
  Badge, Button, Card, Checkbox, Container, DataTable, Dialog, Disclosure, Field, Grid,
  IconButton, Inline, InlineNotice, Progress, Radio, Select, Skeleton, Stack, StatusPanel,
  Switch, Tabs, TextArea, TextInput,
} from '../src/index.js';
import '../src/styles.css';
import './catalog.css';

const colors = [
  ['Canvas', '--wds-canvas'], ['Surface', '--wds-surface'], ['Accent', '--wds-accent-bg'],
  ['Info', '--wds-info-bg'], ['Success', '--wds-success-bg'], ['Warning', '--wds-warning-bg'],
  ['Danger', '--wds-danger-bg'], ['Text', '--wds-text'],
];

function App() {
  const [dark, setDark] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [tab, setTab] = useState('overview');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [kind, setKind] = useState<'loading' | 'empty' | 'error' | 'success'>('empty');
  useEffect(() => { document.documentElement.dataset.wdsTheme = dark ? 'dark' : 'light'; }, [dark]);

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="masthead"><Container className="masthead-inner">
      <a className="brand" href="#main"><span className="mark" aria-hidden="true"><i /><i /><i /></span> Web Design System</a>
      <nav aria-label="Catalog" className="nav">
        <a href="#tokens">Tokens</a><a href="#components">Components</a><a href="#install">Install</a>
      </nav>
      <Switch label="Dark theme" checked={dark} onChange={event => setDark(event.target.checked)} />
    </Container></header>
    <main id="main">
      <Container className="hero">
        <div>
          <h1>A shared foundation for web interfaces</h1>
          <p>Design tokens, accessible React components, and layout primitives that work across services.</p>
          <Inline>
            <a className="wds-button" href="#components">Browse components</a>
            <a className="wds-button" data-variant="secondary" href="https://github.com/Juseong-cmd/web-design-system">View source</a>
          </Inline>
        </div>
        <div className="hero-sample">
          <Card><Stack gap={3}>
            <Inline className="sample-title"><strong>Project overview</strong><Badge tone="success">Active</Badge></Inline>
            <div className="sample-row"><span>Progress</span><span>64%</span></div>
            <Progress label="Example project progress" value={64} />
            <InlineNotice tone="info">Your workspace is up to date.</InlineNotice>
          </Stack></Card>
        </div>
      </Container>
      <Container className="body">
        <section id="tokens" aria-labelledby="tokens-title">
          <h2 id="tokens-title">Design tokens</h2>
          <p className="section-copy">Use semantic names to keep components consistent across themes.</p>
          <div className="swatches">
            {colors.map(([label, variable]) => <div key={variable} className="swatch-card">
              <div aria-hidden="true" className="swatch" style={{ background: `var(${variable})` }} />
              <strong>{label}</strong><code>{variable}</code>
            </div>)}
          </div>
        </section>
        <section id="components" aria-labelledby="components-title">
          <h2 id="components-title">Component catalog</h2>
          <Grid className="examples" gap={4}>
            <Card><h3>Actions</h3><Stack gap={3}>
              <Inline><Button onClick={() => setDialog(true)}>Open dialog</Button><Button variant="secondary">Secondary</Button><Button variant="quiet">Quiet</Button></Inline>
              <Inline><Button variant="danger">Danger</Button><Button loading>Saving</Button><Button disabled>Unavailable</Button><IconButton label="Add item">+</IconButton></Inline>
              <Inline><Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button></Inline>
            </Stack></Card>
            <Card><h3>Form controls</h3><form noValidate onSubmit={event => {
              event.preventDefault();
              const name = new FormData(event.currentTarget).get('displayName');
              setError(String(name ?? '').trim() ? '' : 'Enter a display name.');
              setNotice(String(name ?? '').trim() ? 'Changes saved.' : '');
            }}>
              <Stack gap={3}>
                <Field label="Display name" hint="Shown to your team." error={error} required><TextInput name="displayName" placeholder="e.g. Alex Kim" /></Field>
                <Field label="Role"><Select name="role" defaultValue="member"><option value="member">Member</option><option value="editor">Editor</option></Select></Field>
                <Field label="Notes"><TextArea name="notes" placeholder="Add a short note" /></Field>
                <Inline><Checkbox label="Email updates" /><Switch label="Notifications" defaultChecked /></Inline>
                <fieldset className="choices"><legend>Visibility</legend><Inline gap={4}><Radio name="visibility" label="Team" defaultChecked /><Radio name="visibility" label="Only me" /></Inline></fieldset>
                <Inline><Button type="submit">Save changes</Button>{notice && <Badge tone="success" role="status">{notice}</Badge>}</Inline>
              </Stack>
            </form></Card>
            <Card><h3>Feedback and status</h3><Stack gap={3}>
              <Inline><Badge tone="neutral">Draft</Badge><Badge tone="info">Info</Badge><Badge tone="success">Active</Badge><Badge tone="warning">Review</Badge><Badge tone="danger">Blocked</Badge></Inline>
              <InlineNotice tone="warning" heading="Review required">Check the details before continuing.</InlineNotice>
              <Field label="Preview state"><Select value={kind} onChange={event => setKind(event.target.value as typeof kind)}>
                <option value="empty">Empty</option><option value="loading">Loading</option><option value="error">Error</option><option value="success">Success</option>
              </Select></Field>
              <StatusPanel kind={kind} heading={{ empty: 'No results yet', loading: 'Loading results', error: 'Results are unavailable', success: 'Results updated' }[kind]}
                action={kind === 'error' && <Button size="sm" variant="secondary" onClick={() => setKind('success')}>Try again</Button>}>
                {kind === 'empty' && 'Items will appear here when added.'}
              </StatusPanel>
              <Skeleton className="example-skeleton" />
            </Stack></Card>
            <Card><h3>Navigation and data</h3><Stack gap={4}>
              <Tabs label="Example workspace" value={tab} onChange={setTab} items={[
                { id:'overview', label:'Overview', content:'Summary of workspace activity.' },
                { id:'activity', label:'Activity', content:'Recent changes and updates.' },
                { id:'settings', label:'Settings', content:'Workspace preferences.' },
              ]} />
              <Disclosure summary="Usage details">Use section tabs for parallel views, and a disclosure for optional detail.</Disclosure>
              <DataTable caption="Example service status">
                <thead><tr><th scope="col">Service</th><th scope="col">Status</th></tr></thead>
                <tbody><tr><td>Dashboard</td><td><Badge tone="success">Available</Badge></td></tr><tr><td>Workspace</td><td><Badge tone="info">Updating</Badge></td></tr></tbody>
              </DataTable>
            </Stack></Card>
          </Grid>
        </section>
        <section id="install" aria-labelledby="install-title">
          <h2 id="install-title">Install</h2>
          <p className="section-copy">Add the versioned package to a React app, or use the token CSS on its own.</p>
          <Inline><a className="wds-button" href="https://github.com/Juseong-cmd/web-design-system/releases/download/v0.1.0/juseong-cmd-web-design-system-0.1.0.tgz">Download package</a><a className="wds-button" data-variant="quiet" href="https://github.com/Juseong-cmd/web-design-system#usage">Read integration guide</a></Inline>
        </section>
      </Container>
    </main>
    <footer><Container className="footer"><span>Web Design System</span><a href="https://github.com/Juseong-cmd/web-design-system">GitHub</a></Container></footer>
    <Dialog open={dialog} onDismiss={() => setDialog(false)} title="Workspace settings" description="Review your preferences before saving."
      footer={<><Button variant="secondary" onClick={() => setDialog(false)}>Cancel</Button><Button onClick={() => setDialog(false)}>Done</Button></>}>
      <p className="dialog-copy">Dialog content stays focused while the overlay is open.</p>
    </Dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
