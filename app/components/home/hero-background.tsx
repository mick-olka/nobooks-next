"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 360° cubemap panoramas in public/panoramas/<id>/{px,nx,py,ny,pz,nz}.webp.
 * Each visit picks a random panorama and smoothly rotates it like the Minecraft
 * title screen, crossfading to another random panorama periodically.
 */
const PANORAMAS = [
	"wooden-hall",
	"night-village",
	"river-bridge",
	"market-square",
	"coastal-city",
	"sunny-village",
	"cliff-fortress",
	"dark-hall",
	"spawn-valley",
	"spawn-gazebo",
] as const;

const ROTATION_SPEED = 0.05; // radians per second (~2.9 deg/s)
const CROSSFADE_INTERVAL_MS = 35_000;
const CROSSFADE_DURATION_MS = 1_800;

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
	vUv = aPos * 0.5 + 0.5;
	gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform samplerCube uCubeA;
uniform samplerCube uCubeB;
uniform float uMix;
uniform float uYaw;
uniform float uPitch;
uniform float uAspect;

void main() {
	vec2 ndc = vUv * 2.0 - 1.0;
	float tanHalfFov = 0.809784; // tan(78 deg / 2)
	vec3 localDir = normalize(vec3(ndc.x * uAspect * tanHalfFov, ndc.y * tanHalfFov, 1.0));

	float cp = cos(uPitch);
	float sp = sin(uPitch);
	vec3 pDir = vec3(
		localDir.x,
		localDir.y * cp + localDir.z * sp,
		-localDir.y * sp + localDir.z * cp
	);

	float cy = cos(uYaw);
	float sy = sin(uYaw);
	vec3 dir = vec3(
		pDir.x * cy + pDir.z * sy,
		pDir.y,
		-pDir.x * sy + pDir.z * cy
	);

	vec4 colA = textureCube(uCubeA, dir);
	if (uMix <= 0.001) {
		gl_FragColor = colA;
	} else {
		vec4 colB = textureCube(uCubeB, dir);
		gl_FragColor = mix(colA, colB, uMix);
	}
}
`;

type FaceSpec = { target: number; file: string };

function shuffled<T>(items: readonly T[]): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = src;
	});
}

function compileShader(
	gl: WebGLRenderingContext,
	type: number,
	source: string,
): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

function createCubeTexture(gl: WebGLRenderingContext): WebGLTexture | null {
	const tex = gl.createTexture();
	if (!tex) return null;
	gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex);
	gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	return tex;
}

async function loadPanoramaIntoTexture(
	gl: WebGLRenderingContext,
	tex: WebGLTexture,
	panoramaId: string,
	faces: FaceSpec[],
): Promise<boolean> {
	try {
		const images = await Promise.all(
			faces.map((f) => loadImage(`/panoramas/${panoramaId}/${f.file}`)),
		);
		if (gl.isContextLost()) return false;
		gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex);
		for (let i = 0; i < faces.length; i++) {
			gl.texImage2D(
				faces[i].target,
				0,
				gl.RGBA,
				gl.RGBA,
				gl.UNSIGNED_BYTE,
				images[i],
			);
		}
		return true;
	} catch {
		return false;
	}
}

export const HeroBackground = () => {
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [ready, setReady] = useState(false);
	const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);

	useEffect(() => {
		const container = containerRef.current;
		const canvas = canvasRef.current;
		if (!container || !canvas) return;

		const order = shuffled(PANORAMAS);
		let orderIdx = 0;

		const gl = canvas.getContext("webgl", {
			alpha: false,
			antialias: false,
			depth: false,
			stencil: false,
			powerPreference: "low-power",
		});

		if (!gl) {
			setFallbackSrc(`/panoramas/${order[0]}/pz.webp`);
			setReady(true);
			return;
		}

		const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
		const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
		const program = gl.createProgram();
		if (!vs || !fs || !program) {
			setFallbackSrc(`/panoramas/${order[0]}/pz.webp`);
			setReady(true);
			return;
		}
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			setFallbackSrc(`/panoramas/${order[0]}/pz.webp`);
			setReady(true);
			return;
		}

		// biome-ignore lint/correctness/useHookAtTopLevel: WebGLRenderingContext.useProgram is a WebGL method, not a React hook
		gl.useProgram(program);

		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(
			gl.ARRAY_BUFFER,
			new Float32Array([-1, -1, 3, -1, -1, 3]),
			gl.STATIC_DRAW,
		);
		const aPos = gl.getAttribLocation(program, "aPos");
		gl.enableVertexAttribArray(aPos);
		gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

		const uCubeA = gl.getUniformLocation(program, "uCubeA");
		const uCubeB = gl.getUniformLocation(program, "uCubeB");
		const uMix = gl.getUniformLocation(program, "uMix");
		const uYaw = gl.getUniformLocation(program, "uYaw");
		const uPitch = gl.getUniformLocation(program, "uPitch");
		const uAspect = gl.getUniformLocation(program, "uAspect");

		const texA = createCubeTexture(gl);
		const texB = createCubeTexture(gl);
		if (!texA || !texB) {
			setFallbackSrc(`/panoramas/${order[0]}/pz.webp`);
			setReady(true);
			return;
		}

		const faces: FaceSpec[] = [
			{ target: gl.TEXTURE_CUBE_MAP_POSITIVE_X, file: "px.webp" },
			{ target: gl.TEXTURE_CUBE_MAP_NEGATIVE_X, file: "nx.webp" },
			{ target: gl.TEXTURE_CUBE_MAP_POSITIVE_Y, file: "py.webp" },
			{ target: gl.TEXTURE_CUBE_MAP_NEGATIVE_Y, file: "ny.webp" },
			{ target: gl.TEXTURE_CUBE_MAP_POSITIVE_Z, file: "pz.webp" },
			{ target: gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, file: "nz.webp" },
		];

		let disposed = false;
		let visible = true;
		let activeTex = texA;
		let nextTex = texB;
		let hasTexture = false;
		let mixValue = 0;
		let crossfadeStart: number | null = null;
		let yaw = Math.random() * Math.PI * 2;
		let lastTime = performance.now();
		let rafId = 0;

		const reducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		const resize = () => {
			const rect = container.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const width = Math.max(1, Math.round(rect.width * dpr));
			const height = Math.max(1, Math.round(rect.height * dpr));
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
				gl.viewport(0, 0, width, height);
			}
		};

		const draw = (now: number) => {
			if (disposed || !hasTexture) return;
			const dt = Math.min((now - lastTime) / 1000, 0.1);
			lastTime = now;

			if (!reducedMotion) {
				yaw += ROTATION_SPEED * dt;
			}

			if (crossfadeStart !== null) {
				const t = (now - crossfadeStart) / CROSSFADE_DURATION_MS;
				if (t >= 1) {
					const tmp = activeTex;
					activeTex = nextTex;
					nextTex = tmp;
					mixValue = 0;
					crossfadeStart = null;
				} else {
					// Smoothstep easing
					mixValue = t * t * (3 - 2 * t);
				}
			}

			const pitch = reducedMotion ? -0.04 : Math.sin(yaw * 0.35) * 0.06 - 0.03;

			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_CUBE_MAP, activeTex);
			gl.uniform1i(uCubeA, 0);

			gl.activeTexture(gl.TEXTURE1);
			gl.bindTexture(gl.TEXTURE_CUBE_MAP, nextTex);
			gl.uniform1i(uCubeB, 1);

			gl.uniform1f(uMix, mixValue);
			gl.uniform1f(uYaw, yaw);
			gl.uniform1f(uPitch, pitch);
			gl.uniform1f(uAspect, canvas.width / Math.max(1, canvas.height));

			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};

		const tick = (now: number) => {
			if (disposed) return;
			if (!document.hidden && visible) {
				draw(now);
			} else {
				lastTime = now;
			}
			if (!reducedMotion) {
				rafId = requestAnimationFrame(tick);
			}
		};

		resize();
		const ro = new ResizeObserver(() => {
			resize();
			if (reducedMotion) draw(performance.now());
		});
		ro.observe(container);

		const io = new IntersectionObserver(
			(entries) => {
				visible = entries[0]?.isIntersecting ?? true;
				if (visible) lastTime = performance.now();
			},
			{ threshold: 0 },
		);
		io.observe(container);

		// Load first random panorama
		loadPanoramaIntoTexture(gl, activeTex, order[orderIdx], faces).then(
			(ok) => {
				if (disposed) return;
				if (!ok) {
					setFallbackSrc(`/panoramas/${order[0]}/pz.webp`);
					setReady(true);
					return;
				}
				hasTexture = true;
				lastTime = performance.now();
				draw(lastTime);
				setReady(true);
				if (!reducedMotion) {
					rafId = requestAnimationFrame(tick);
				}
			},
		);

		// Periodically crossfade to the next random panorama
		const swapTimer = reducedMotion
			? null
			: window.setInterval(() => {
					if (disposed || document.hidden || !visible || !hasTexture) return;
					if (crossfadeStart !== null) return;
					orderIdx = (orderIdx + 1) % order.length;
					loadPanoramaIntoTexture(gl, nextTex, order[orderIdx], faces).then(
						(ok) => {
							if (!disposed && ok) {
								crossfadeStart = performance.now();
							}
						},
					);
				}, CROSSFADE_INTERVAL_MS);

		return () => {
			disposed = true;
			cancelAnimationFrame(rafId);
			if (swapTimer !== null) window.clearInterval(swapTimer);
			ro.disconnect();
			io.disconnect();
			gl.deleteTexture(texA);
			gl.deleteTexture(texB);
			gl.deleteBuffer(buffer);
			gl.deleteProgram(program);
			gl.deleteShader(vs);
			gl.deleteShader(fs);
		};
	}, []);

	return (
		<div
			ref={containerRef}
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 overflow-hidden"
		>
			{fallbackSrc ? (
				// biome-ignore lint/performance/noImgElement: fallback when WebGL is unavailable
				<img src={fallbackSrc} alt="" className="h-full w-full object-cover" />
			) : (
				<canvas
					ref={canvasRef}
					className={`h-full w-full ${ready ? "" : "invisible"}`}
				/>
			)}
			<div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/60" />
			{/* Blend the bottom edge into the page below. */}
			<div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-base-200" />
		</div>
	);
};
