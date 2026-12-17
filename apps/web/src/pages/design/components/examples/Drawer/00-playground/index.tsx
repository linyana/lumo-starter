import { useState } from 'react';
import { Button, Drawer, Input } from '@/components';
import type { Demo, DemoProps } from '../../../registry';
import { choices } from '../../choice';
import { lines, onOf, textOf } from '../../util';

const sides = ['right', 'left', 'down', 'up'] as const;

const sideOf = (props: DemoProps) => sides.find((side) => side === props.side) ?? 'right';

const emptyFilters = { search: '', domain: '' };

const Stage = ({ props }: { props: DemoProps }) => {
	const on = (key: string) => onOf({ props, key });
	const [open, setOpen] = useState(false);
	const [filters, setFilters] = useState(emptyFilters);
	const [draft, setDraft] = useState(filters);

	return (
		<Drawer
			open={open}
			onOpenChange={(next) => {
				if (next) setDraft(filters);
				setOpen(next);
			}}
			title={textOf({ props, own: 'Filters' })}
			description={on('description') ? 'They apply to everything you see here.' : undefined}
			side={sideOf(props)}
			footer={
				on('footer') ? (
					<>
						<Button variant="ghost" disabled={!on('body')} onClick={() => setDraft(emptyFilters)}>
							Reset
						</Button>
						<Button
							onClick={() => {
								setFilters(draft);
								setOpen(false);
							}}
						>
							Apply
						</Button>
					</>
				) : undefined
			}
			trigger={<Button variant="outline">Filters</Button>}
		>
			{on('body') && (
				<div className="space-y-2">
					<Input
						aria-label="Search members"
						placeholder="Search members"
						value={draft.search}
						onChange={(event) => setDraft({ ...draft, search: event.target.value })}
						clearable
					/>
					<Input
						aria-label="Domain"
						placeholder="Domain"
						value={draft.domain}
						onChange={(event) => setDraft({ ...draft, domain: event.target.value })}
					/>
				</div>
			)}
		</Drawer>
	);
};

const demo: Demo = {
	overview: 'compact',
	controls: {
		side: choices(sides, 'down opens at the bottom, up opens at the top'),
		description: { hint: 'one line under the title, wired to the panel' },
		body: { hint: 'the form the drawer is for' },
		footer: { hint: 'the Reset and Apply pair, at the foot' },
	},
	props: { side: 'right', description: true, body: true, footer: true },
	text: { title: 'Title', placeholder: 'Filters' },
	Stage,
	usage: (props) => {
		const description = onOf({ props, key: 'description' });
		const body = onOf({ props, key: 'body' });
		const footer = onOf({ props, key: 'footer' });
		const editable = body && footer;

		return lines(
			editable && "const emptyFilters = { search: '', domain: '' };",
			footer && 'const [open, setOpen] = useState(false);',
			editable && 'const [filters, setFilters] = useState(emptyFilters);',
			editable && 'const [draft, setDraft] = useState(filters);',
			footer && '',
			'return (',
			'  <Drawer',
			footer && '    open={open}',
			editable && '    onOpenChange={(next) => {',
			editable && '      if (next) setDraft(filters);',
			editable && '      setOpen(next);',
			editable && '    }}',
			footer && !body && '    onOpenChange={setOpen}',
			`    title={${JSON.stringify(textOf({ props, own: 'Filters' }))}}`,
			description && '    description="They apply to everything you see here."',
			sideOf(props) !== 'right' && `    side="${sideOf(props)}"`,
			'    trigger={<Button variant="outline">Filters</Button>}',
			footer && '    footer={',
			footer && '      <>',
			editable &&
				'        <Button variant="ghost" onClick={() => setDraft(emptyFilters)}>Reset</Button>',
			footer && !body && '        <Button variant="ghost" disabled>Reset</Button>',
			editable && '        <Button onClick={() => {',
			editable && '          setFilters(draft);',
			editable && '          setOpen(false);',
			editable && '        }}>Apply</Button>',
			footer && !body && '        <Button onClick={() => setOpen(false)}>Apply</Button>',
			footer && '      </>',
			footer && '    }',
			body ? '  >' : '  />',
			body && '    <div className="space-y-2">',
			body && '      <Input',
			body && '        aria-label="Search members"',
			body && '        placeholder="Search members"',
			editable && '        value={draft.search}',
			editable &&
				'        onChange={(event) => setDraft({ ...draft, search: event.target.value })}',
			body && '        clearable',
			body && '      />',
			body && '      <Input',
			body && '        aria-label="Domain"',
			body && '        placeholder="Domain"',
			editable && '        value={draft.domain}',
			editable &&
				'        onChange={(event) => setDraft({ ...draft, domain: event.target.value })}',
			body && '      />',
			body && '    </div>',
			body && '  </Drawer>',
			');',
		);
	},
};

export default demo;
