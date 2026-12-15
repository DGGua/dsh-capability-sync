import * as esbuild from 'esbuild';

await esbuild.build({
	entryPoints: ['src/boot.ts'],
	bundle: true,
	format: 'iife',
	platform: 'browser',
	target: 'es2022',
	outfile: 'client.js',
	legalComments: 'none',
});
