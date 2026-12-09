# Agent instructions

Two tests decide whether a line belongs in this file: **a comment is worth writing only where the
code cannot say what it means**, and **a rule no tool executes is a comment pretending to be a
standard**. So every rule below names its judge — a compiler error, a lint rule, an `ls` — or it is
decidable by reading the one file in front of you. Anything else is a preference, and a preference
belongs in the pull request that argues for it, not here.

## Comments

**Code is truth. A comment is written only where the code cannot say what it means.** The name, the type and the
shape of the branch already carry what happens; a comment that repeats them reads one level louder
and then drifts, and the reader soon believes the prose over the code. Write one where the reason is
not in this repository at all: a wire a spec dictates, an ordering that exists for a side effect
outside the function, a workaround pinned to a version someone else ships. `// handle the edge case`
and `// added for the delete flow` are the two shapes to cut — the first says nothing the next line
did not, the second narrates a change instead of the code that remains.

## Functions

**Two or more parameters become one object parameter.** A function takes one positional value at most;
anything beyond that is a named object, so a call site reads as labels and a new field never re-orders
existing arguments.

```ts
// no
getUsers(page, pageSize, filter);
// yes
getUsers({ page, pageSize, filter });
```

## Components

**Feature code composes the packaged components, never the parts they are built from.** Anything under
`apps/web/src` outside `components/` imports from `@/components`; `@/components/ui/*/parts`,
`@base-ui/react/*`, and a hand-rolled `<table>` or `<button>` are the same mistake — a second copy of
the padding, the focus ring and the tokens, which then drifts from the first.

```tsx
// no — reaches past the wrapper, and past the tokens with it
import { TableRow } from '@/components/ui/data/table/parts';
<button className="grid size-5 place-items-center rounded">…</button>;

// yes
import { Button, Table } from '@/components';
<Button variant="ghost" size="icon-xs" icon={<ChevronRight />} />;
```

**When a component does not carry what the screen needs, stop and ask before extending it.** A missing
`size`, a missing slot, a prop that would change another screen's behaviour — those are decisions about
the design system, not about the feature. Name the component, say what is missing and what the extension
would cost, then wait. Faking a variant the component does not have (re-styling it with `className`,
wrapping it, copying it into the page) is what this rule exists to prevent; `className` for spacing and
layout is fine, a new look is not.

Judge: these three return nothing.

```bash
rg -n "components/ui/.*/parts" apps/web/src -g '!**/components/**'
rg -n "@base-ui" apps/web/src -g '!**/components/**'
rg -n "<button|<table" apps/web/src/pages apps/web/src/providers -g '!**/pages/design/**'
```
