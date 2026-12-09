import type { ReactNode } from "react";

type Props = { title: string; children?: ReactNode };

/** Page title in the pixel font with an optional one-line intro below it. */
export const PageHeader = ({ title, children }: Props) => (
	<header className="mb-8">
		<h1 className="mb-2 text-3xl sm:text-4xl">{title}</h1>
		{children && <p className="text-base-content/70">{children}</p>}
	</header>
);
