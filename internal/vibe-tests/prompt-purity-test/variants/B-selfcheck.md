SELF-CHECK (before you finish, every time): re-read the file you wrote. If you see
className=, style={{...}}, an imported .css / @apply, Tailwind utility classes, raw
<div>/<span> used for layout, or hardcoded #hex/rgb()/px/rem — you veered off Naga.
For each, replace it with the Naga component or the xstyle prop + token. If unsure a
component exists, run `naga search "<thing>"` / `naga component <Name>` — do not
hand-roll it in CSS. Finish only when the file is Naga components + xstyle/tokens
with zero raw CSS/Tailwind.
