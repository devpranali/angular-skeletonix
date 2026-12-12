// The repository root is the source package; the publishable package is built
// into dist/ by ng-packagr (which drops this script from dist/package.json).
console.error('Publish the built package instead: npm run release (or: npm run build && npm publish ./dist)');
process.exit(1);
