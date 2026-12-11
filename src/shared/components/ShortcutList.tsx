import Kbd from './Kbd';

/** A keyboard shortcut, as in `0` "all shapes" */
interface Shortcut {
  keys: readonly string[];
  action: string;
}

/** Shortcuts that belong together, such as the ones that pick shapes */
export interface ShortcutGroup {
  label: string;
  shortcuts: readonly Shortcut[];
}

/**
 * A page's keyboard shortcuts at the foot of its info details, under a thin rule,
 * one column per group. Desktop only, since a phone has no keys.
 */
export default function ShortcutList({ groups }: { groups: readonly ShortcutGroup[] }) {
  return (
    <section
      className="mt-4 hidden border-t border-gray-900/10 pt-4 text-left md:block dark:border-white/10"
      aria-label="Keyboard shortcuts"
    >
      <h3 className="text-xs font-medium text-gray-900 dark:text-gray-100">Keyboard shortcuts</h3>
      <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-4">
        {groups.map((group) => (
          <div key={group.label}>
            <h4 className="mb-2 text-xs text-gray-500 dark:text-gray-400">{group.label}</h4>
            <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-xs">
              {group.shortcuts.map(({ keys, action }) => (
                <div key={action} className="contents">
                  <dt className="flex gap-1">
                    {keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </dt>
                  <dd className="text-gray-600 dark:text-gray-300">{action}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
