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

## Layout

**A directory is a thing the reader does; the files in it are parts of that.** Under a feature root
the only file is `index.tsx`; every other directory is either an event — `list/`, `detail/`, `create/`,
`delete/` — or `common/`, and each one holds exactly one `index.tsx`. A part used by one event lives
inside that event; the moment two events want it, it moves up into `common/`. Judge:

```bash
find apps/web/src/pages -name '*.tsx' -not -name 'index.tsx' -not -path '*/design/*'   # returns nothing
```

and every directory under `common/` appears in two or more imports.

**A prop type lives next to the component that reads it.** A page declares `IPropsType` in its own
file; a neighbouring `types.ts` that only forwards types makes one component cost two files. Types
shared by more than one page are domain types, and they move towards where the domain lives, not into
a drawer beside a page. Judge:

```bash
find apps/web/src/pages -name 'types.ts'   # returns nothing
```

**A path is spelled once.** `apps/web/src/paths.ts` holds every route the app builds or links to, so
renaming a page is one edit instead of a hunt through strings. Judge: only `paths.ts` may carry a
path literal.

```bash
rg -n "'settings/|'overview'" apps/web/src -g '!**/paths.ts' -g '!**/pages/design/**'
```

## Foundations

**Build the foundation, not the habit.** A behaviour more than one screen will want belongs in the
thing those screens already use — not in a line every screen has to remember. The unsaved-changes
guard is the worked example: `<Form>` registers a submittable form by itself, so a page written next
year is guarded before anyone reads this file, and the only page-level trace is a `hint`. When you
reach for a convention ("every detail page must call X"), move X into the component or hook the
detail page already calls. Judge: the diff that adds a page touches no shared file.

**`components/` names the seam; `providers/` decides the policy.** `Form` publishes
`FormWatcherContext` and learns nothing about routing, stores or why anyone cares;
`providers/edits` supplies the watcher, the blocker and the bar. Judge:

```bash
rg -n "@/providers" apps/web/src/components   # returns nothing
```

**A default is a decision; an exception is a line you can grep.** Shared behaviour ships on for the
thing it applies to, and the way out is an explicit argument, never the absence of a call. Judge: the
only way to exempt a watched form is this spelling, so every hit is a reviewer's question.

```bash
rg -n "\bwatch: false" apps/web/src
```

**One mechanism, however many entrances.** `guard={{ … }}` on a form and `attempt(run)` on a click are
two doors into one registry, not two implementations of one idea — `attempt` exists because a click
that swaps the subject in place (a list pane, a canvas) has no form for anyone to watch. Judge: each
is defined once.

```bash
rg -n "export const registerGuard|const blockWhenDirty" apps/web/src
```

**Leave the next reviewer one file.** A change is finished when it can be checked by reading one file:
the wiring in the page, and behind it an API of a few names. A feature that only works while two
distant files agree is not finished — it is a bug report with a delay on it. Judge: you are the judge;
say which file you read.
