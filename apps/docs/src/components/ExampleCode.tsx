import React, { useState } from 'react';
import CodeBlock from '@theme/CodeBlock';
import { Alert } from '../../../../packages/components/src/Alert';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Select } from '../../../../packages/components/src/Select';
import { type ExampleId, getExample, loadCode } from './exampleData';

interface CodeFile {
  name: string;
  code: string;
}

/** The code of an example, one file at a time. It comes from the files that run the example. */
export default function ExampleCode({ id }: { id: ExampleId }): React.ReactElement {
  const [files, setFiles] = useState<CodeFile[]>();
  const [state, setState] = useState<'ready' | 'loading' | 'failed'>('ready');
  const [name, setName] = useState('');
  const file = files?.find((item) => item.name === name) ?? files?.[0];

  const load = async () => {
    setState('loading');
    try {
      setFiles((await loadCode[id]()).default as CodeFile[]);
    } catch {
      setState('failed');
    }
  };

  if (!files || !file)
    return (
      <>
        {state === 'failed' && <Alert variant="danger" title="The code didn’t load" description="Check your connection and try again." />}
        <Button kind="secondary" isLoading={state === 'loading'} loadingText="Loading" onClick={load}>
          Show code ({getExample(id).fileCount} files)
        </Button>
      </>
    );
  return (
    <>
      <FormControl>
        <FormLabel>File</FormLabel>
        <Select value={file.name} onChange={(event) => setName(event.target.value)}>
          {files.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </Select>
      </FormControl>
      <CodeBlock key={file.name} language={file.name.split('.').pop()} className="docs-example-code">
        {file.code}
      </CodeBlock>
    </>
  );
}
