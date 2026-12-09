"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

type Props = {
	children: ReactNode;
	/** Collapsed height in pixels; content shorter than this is shown in full. */
	collapsedHeight?: number;
	/**
	 * When set, "Читати далі" opens this page instead of expanding in place,
	 * for previews whose full text lives elsewhere.
	 */
	moreHref?: string;
};

export const CollapsibleText = ({
	children,
	collapsedHeight = 320,
	moreHref,
}: Props) => {
	const contentRef = useRef<HTMLDivElement>(null);
	const [expanded, setExpanded] = useState(false);
	const [overflows, setOverflows] = useState(false);

	useEffect(() => {
		const element = contentRef.current;
		if (!element) return;
		const check = () =>
			setOverflows(element.scrollHeight > collapsedHeight + 40);
		check();
		const observer = new ResizeObserver(check);
		observer.observe(element);
		return () => observer.disconnect();
	}, [collapsedHeight]);

	const collapsed = overflows && !expanded;

	return (
		<div>
			<div
				ref={contentRef}
				className="relative overflow-hidden"
				style={collapsed ? { maxHeight: collapsedHeight } : undefined}
			>
				{children}
				{collapsed && (
					<div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-100 to-transparent" />
				)}
			</div>
			{overflows &&
				(moreHref ? (
					<Link href={moreHref} className="btn btn-ghost btn-sm mt-2">
						Читати далі →
					</Link>
				) : (
					<button
						type="button"
						className="btn btn-ghost btn-sm mt-2"
						aria-expanded={expanded}
						onClick={() => setExpanded((value) => !value)}
					>
						{expanded ? "Згорнути" : "Читати далі"}
					</button>
				))}
		</div>
	);
};
