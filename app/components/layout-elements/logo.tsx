import Image from "next/image";
import Link from "next/link";
import type { Season } from "@/app/lib/season";

type Props = { logoName: string; redirectTo?: string; season?: Season };

export const Logo = ({ logoName, redirectTo, season }: Props) => {
	const src =
		season === "winter" ? "/images/logo_snow.png" : "/images/logo1.png";
	return (
		<Link href={redirectTo || "/"}>
			<div className="navbar-center flex items-center">
				<Image
					alt="Logo"
					src={src}
					width={80}
					height={80}
					className="w-8 h-8"
				/>
				<p className="btn-ghost btn text-xl normal-case font-minecraft">
					{logoName}
				</p>
			</div>
		</Link>
	);
};
