# Firehorse with Next.js

These steps use the App Router (`app/`).

## 1. Install

```sh
npm i firehorse@next
```

## 2. Import it in the root layout

Next.js lets a layout import global CSS from a package. Import Firehorse once in `app/layout.tsx`, and every page gets it:

```tsx
import "firehorse";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="fh-page">
          <main id="main" className="fh-main">{children}</main>
        </div>
      </body>
    </html>
  );
}
```

## 3. Add behavior in a client component (optional)

Behavior modules touch the page, so they run in the browser. Import them from a client component that the layout renders:

```sh
npm i firehorse-js@next
```

```tsx
"use client";
import { useEffect } from "react";

export function FirehorseBehavior() {
  useEffect(() => {
    import("firehorse-js/fold");
    import("firehorse-js/datatable");
  }, []);
  return null;
}
```

For React components with focus and keyboard handling, add `firehorse-react` (`npm i firehorse-react@next`).

## 4. Write markup

Use `className` instead of `class`. Every component's markup is at [firehorse.design/components](https://firehorse.design/components/).
